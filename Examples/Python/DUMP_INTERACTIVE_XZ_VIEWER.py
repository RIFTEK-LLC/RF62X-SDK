#!/usr/bin/env python3
"""
Detailed dump viewer example for RF62X Python SDK.

Scenario implemented by this script:
1) Start dump recording on scanner (example: 100 profiles).
2) Wait until scanner reports that dump is filled.
3) Download dump profiles into SDK/Python memory.
4) On each Enter key press:
   - show selected profile header counters in console,
   - print X and Z arrays to console,
   - draw profile in a separate 2D plot window (X axis, Z axis).

Important notes:
- This script works with 2D profiles, so points are (x, z).
- If you need a 3-column XYZ table, this script builds it as:
      y = profile_index
  (change this rule to your conveyor/encoder logic if needed).
"""

import os
import time
from typing import Dict, List, Optional, Tuple

# Keep current working directory equal to this script directory.
# PYSDK_SMART loads RF62X-SDK.dll using a relative path "./RF62X-SDK.dll",
# so we force predictable resolution no matter where script is started from.
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(SCRIPT_DIR)

try:
    # Matplotlib is used for a separate interactive 2D window.
    import matplotlib.pyplot as plt
except ImportError as exc:
    raise RuntimeError(
        "matplotlib is required for plotting. Install it with: pip install matplotlib"
    ) from exc

# Import SDK wrapper from local Examples/Python folder.
from PYSDK_SMART import (  # noqa: E402
    PROFILE_DATA_TYPES,
    connect,
    disconnect,
    get_dumps_profiles,
    get_info,
    get_param,
    kSERVICE,
    read_params,
    sdk_cleanup,
    sdk_init,
    search,
    set_param,
    start_dump_recording,
    write_params,
)


# ------------------------------ Configuration ------------------------------ #

# Target scanner IP. Set to None to use the first discovered scanner.
TARGET_IP: Optional[str] = None

# Number of profiles to record into scanner dump.
DUMP_PROFILES_TO_RECORD = 100

# How long we wait for dump filling before failing.
RECORDING_WAIT_TIMEOUT_SEC = 60

# Dump download timeout in milliseconds.
DOWNLOAD_TIMEOUT_MS = 30000

# Try to switch scanner stream/dump format to PROFILE.
# This helps when scanner is currently configured for RAW/PIXELS-like format.
AUTO_SWITCH_TO_PROFILE_FORMAT = True

# Print full arrays X/Z. For large profiles this is very verbose.
# Keep True because this example explicitly demonstrates array output.
PRINT_FULL_ARRAYS = True

# When True, plotting line is explicitly broken on points where both X and Z are zero.
# This removes artificial diagonal connectors caused by zero-padded dump tails/heads.
BREAK_PLOT_LINE_ON_ZERO_ZERO_POINTS = True


# ------------------------------ Helper logic ------------------------------- #

def find_scanner(target_ip: Optional[str]) -> Tuple[object, Dict]:
    """
    Search scanners and return one scanner object + its info dict.
    If target_ip is None, return first scanner.
    """
    scanners = search(timeout=800, protocol=kSERVICE)
    if not scanners:
        raise RuntimeError("No RF62X scanner found on network.")

    selected_scanner = None
    selected_info = None
    discovered_ips: List[str] = []

    for sc in scanners:
        info = get_info(sc, kSERVICE)
        ip = info.get("user_network_ip")
        discovered_ips.append(str(ip))

        if target_ip is None and selected_scanner is None:
            selected_scanner = sc
            selected_info = info

        if target_ip is not None and ip == target_ip:
            selected_scanner = sc
            selected_info = info
            break

    if selected_scanner is None:
        raise RuntimeError(
            f"Scanner with IP {target_ip} not found. Discovered IPs: {discovered_ips}"
        )

    return selected_scanner, selected_info


def ensure_profile_format(scanner: object) -> None:
    """
    Ensure scanner format is PROFILE if possible.
    This function is best-effort and keeps running if parameter is unavailable.
    """
    read_params(scanner, kSERVICE, timeout=3000)
    fmt = get_param(scanner, "user_streams_format")
    if fmt is None:
        print("[WARN] user_streams_format parameter is unavailable.")
        return

    current_value = int(fmt.get("value", 0))
    current_name = None
    if fmt.get("enumIndexes"):
        current_name = fmt["enumIndexes"].get(current_value, "UNKNOWN")

    print(f"[FMT] current user_streams_format={current_value} ({current_name})")

    if current_value == int(PROFILE_DATA_TYPES.PROFILE):
        return

    if not AUTO_SWITCH_TO_PROFILE_FORMAT:
        print("[FMT] auto switch to PROFILE is disabled by config.")
        return

    # Preferred way: set by enum key.
    changed = set_param(scanner, "user_streams_format", "DATA_FORMAT_PROFILE")

    # Fallback: set by numeric value (0x11) if enum key mapping is not available.
    if not changed:
        changed = set_param(scanner, "user_streams_format", int(PROFILE_DATA_TYPES.PROFILE))

    if not changed:
        print("[WARN] Failed to set user_streams_format to PROFILE.")
        return

    if not write_params(scanner, kSERVICE, timeout=3000):
        print("[WARN] write_params failed after format change.")
        return

    read_params(scanner, kSERVICE, timeout=3000)
    fmt_after = get_param(scanner, "user_streams_format")
    if fmt_after is not None:
        v = int(fmt_after.get("value", 0))
        name_after = None
        if fmt_after.get("enumIndexes"):
            name_after = fmt_after["enumIndexes"].get(v, "UNKNOWN")
        print(f"[FMT] after switch user_streams_format={v} ({name_after})")


def wait_until_dump_filled(scanner: object, expected_profiles: int) -> None:
    """
    Poll scanner user_dump_size until required profile count is reached.
    """
    started = time.time()
    while True:
        read_params(scanner, kSERVICE, timeout=3000)
        size_param = get_param(scanner, "user_dump_size")

        current_size = 0
        if size_param is not None:
            current_size = int(size_param.get("value", 0))

        print(f"[DUMP] current profiles in dump: {current_size}/{expected_profiles}")

        if current_size >= expected_profiles:
            return

        elapsed = time.time() - started
        if elapsed > RECORDING_WAIT_TIMEOUT_SEC:
            raise TimeoutError(
                f"Dump recording timeout. user_dump_size={current_size}, "
                f"expected={expected_profiles}, wait={RECORDING_WAIT_TIMEOUT_SEC}s"
            )

        time.sleep(0.25)


def extract_xz(profile: Dict) -> Tuple[List[float], List[float], str]:
    """
    Convert SDK profile dict to X and Z arrays.
    Returns:
        x_values, z_values, source
    source is "points" or "pixels" and explains which data branch was used.
    """
    # Normal case for profile format: explicit metric points (x,z).
    if "points" in profile:
        points = profile["points"]
        x_vals = [float(pt.x) for pt in points]
        z_vals = [float(pt.z) for pt in points]
        return x_vals, z_vals, "points"

    # Fallback case for pixels format: only one axis is physical value.
    # We still build X,Z arrays so plotting/inspection keeps working.
    if "pixels" in profile:
        pixels = profile["pixels"]
        x_vals = [float(i) for i in range(len(pixels))]
        z_vals = [float(v) for v in pixels]
        return x_vals, z_vals, "pixels"

    return [], [], "none"


def build_plot_series(x_vals: List[float], z_vals: List[float]) -> Tuple[List[float], List[float], int]:
    """
    Prepare X/Z arrays specifically for drawing.

    If BREAK_PLOT_LINE_ON_ZERO_ZERO_POINTS is enabled, every (0,0) pair
    is converted to (NaN, NaN). Matplotlib does not draw line segments
    through NaN, so false diagonals disappear while raw arrays remain intact.
    """
    if not BREAK_PLOT_LINE_ON_ZERO_ZERO_POINTS:
        return x_vals, z_vals, 0

    plot_x: List[float] = []
    plot_z: List[float] = []
    replaced = 0
    eps = 1e-12

    for x, z in zip(x_vals, z_vals):
        if abs(x) <= eps and abs(z) <= eps:
            plot_x.append(float("nan"))
            plot_z.append(float("nan"))
            replaced += 1
        else:
            plot_x.append(x)
            plot_z.append(z)

    return plot_x, plot_z, replaced


def print_profile_header(profile: Dict, profile_index: int, total: int) -> None:
    """
    Print useful header counters and metadata for current profile.
    """
    hdr = profile.get("header", {})
    data_type = int(hdr.get("data_type", 0))
    proto_major = hdr.get("proto_version_major")
    proto_minor = hdr.get("proto_version_minor")

    print("\n" + "=" * 92)
    print(f"PROFILE {profile_index + 1}/{total}")
    print("-" * 92)
    print(f"data_type        : {data_type} (0x{data_type:02X})")
    print(f"protocol version : {proto_major}.{proto_minor}")
    print(f"measure_count    : {hdr.get('measure_count')}")
    print(f"packet_count     : {hdr.get('packet_count')}")
    print(f"step_count       : {hdr.get('step_count')}")
    print(f"system_time      : {hdr.get('system_time')}")
    print(f"serial_number    : {hdr.get('serial_number')}")
    print(f"payload_size     : {hdr.get('payload_size')}")
    print(f"bytes_per_point  : {hdr.get('bytes_per_point')}")
    print("=" * 92)


def create_plot_window():
    """
    Initialize interactive matplotlib window and return fig/ax/line objects.
    """
    plt.ion()
    fig, ax = plt.subplots(num="RF62X Dump Profile Viewer (X-Z)")
    line, = ax.plot([], [], linewidth=1.2)
    ax.set_xlabel("X")
    ax.set_ylabel("Z")
    ax.grid(True, alpha=0.35)
    return fig, ax, line


def update_plot(fig, ax, line, x_vals: List[float], z_vals: List[float], title: str) -> None:
    """
    Redraw line in existing window for current profile.
    """
    line.set_data(x_vals, z_vals)
    ax.relim()
    ax.autoscale_view()
    ax.set_title(title)
    fig.canvas.draw_idle()
    fig.canvas.flush_events()


def main() -> None:
    scanner = None
    fig = None

    # This list stores the final XYZ table for all processed profiles.
    # Every element is one point row: (x, y, z).
    all_xyz_rows: List[Tuple[float, float, float]] = []

    sdk_init()
    try:
        scanner, info = find_scanner(TARGET_IP)
        print("[SDK] selected scanner:")
        print(f"      name   = {info.get('user_general_deviceName')}")
        print(f"      serial = {info.get('fact_general_serial')}")
        print(f"      ip     = {info.get('user_network_ip')}")

        if not connect(scanner):
            raise RuntimeError("connect() returned FALSE")

        # Optional but useful: force profile format before recording.
        ensure_profile_format(scanner)

        print(f"[DUMP] start recording {DUMP_PROFILES_TO_RECORD} profiles...")
        if not start_dump_recording(scanner, DUMP_PROFILES_TO_RECORD):
            raise RuntimeError("start_dump_recording() failed")

        wait_until_dump_filled(scanner, DUMP_PROFILES_TO_RECORD)

        print(
            f"[DUMP] downloading {DUMP_PROFILES_TO_RECORD} profiles "
            f"(timeout={DOWNLOAD_TIMEOUT_MS} ms)..."
        )
        dump_profiles = get_dumps_profiles(
            scanner,
            index=0,
            count=DUMP_PROFILES_TO_RECORD,
            timeout=DOWNLOAD_TIMEOUT_MS,
            protocol=kSERVICE,
        )
        print(f"[DUMP] downloaded profiles: {len(dump_profiles)}")

        if not dump_profiles:
            raise RuntimeError("No profiles were downloaded from dump.")

        fig, ax, line = create_plot_window()

        print(
            "\nInteractive mode:\n"
            "- Press Enter to show next profile.\n"
            "- Type 'q' and press Enter to stop iteration.\n"
        )

        total = len(dump_profiles)
        for profile_index, profile in enumerate(dump_profiles):
            cmd = input(
                f"Press Enter for profile {profile_index + 1}/{total} (or 'q' to quit): "
            ).strip().lower()
            if cmd == "q":
                break

            print_profile_header(profile, profile_index, total)

            x_vals, z_vals, source = extract_xz(profile)
            if not x_vals or not z_vals:
                print("[WARN] Profile has no points/pixels payload.")
                continue

            plot_x, plot_z, replaced = build_plot_series(x_vals, z_vals)

            # Build XYZ rows.
            # For this 2D data stream we define Y as profile index.
            # Replace this with your real Y logic if you have encoder/timestamp mapping.
            y_val = float(profile_index)
            for x, z in zip(x_vals, z_vals):
                all_xyz_rows.append((x, y_val, z))

            print(f"[DATA] source={source}, point_count={len(x_vals)}")
            if replaced > 0:
                print(f"[PLOT] line breaks inserted on {replaced} zero (x,z) points")

            if PRINT_FULL_ARRAYS:
                print("X array:")
                print(x_vals)
                print("Z array:")
                print(z_vals)
            else:
                # Less verbose fallback branch.
                print(f"X preview: {x_vals[:10]} ...")
                print(f"Z preview: {z_vals[:10]} ...")

            update_plot(
                fig,
                ax,
                line,
                plot_x,
                plot_z,
                title=f"Profile {profile_index + 1}/{total} ({source})",
            )

        print("\n[RESULT]")
        print(f"Total XYZ rows collected: {len(all_xyz_rows)}")
        if all_xyz_rows:
            print("First 5 XYZ rows:")
            for row in all_xyz_rows[:5]:
                print(row)

        input("\nPress Enter to close plot window and exit...")

    finally:
        try:
            if scanner is not None:
                disconnect(scanner)
        except Exception:
            pass

        sdk_cleanup()

        try:
            plt.ioff()
            plt.close("all")
        except Exception:
            pass


if __name__ == "__main__":
    main()
