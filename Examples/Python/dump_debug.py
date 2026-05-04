import os, sys, time, traceback, faulthandler
import contextlib, io
from configparser import ConfigParser
from pathlib import Path

import PYSDK_SMART as sdk

# чтобы DLL искалась рядом со скриптом
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(SCRIPT_DIR)

# пишем краши в файл
faulthandler.enable(open("crash_faulthandler.log", "w", encoding="utf-8"))

def normalize_ip(v):
    if isinstance(v, (list, tuple)) and len(v) == 4:
        return ".".join(str(int(x)) for x in v)
    if isinstance(v, str) and v.strip():
        return v.strip()
    return None

def load_ip():
    cp = ConfigParser(strict=False)
    cp.read(Path(SCRIPT_DIR) / "config.ini", encoding="utf-8")
    return cp.get("scanner", "ip", fallback="192.168.16.199").strip()

def main():
    # восстанавливаем stderr на всякий случай
    if sys.stderr is None:
        sys.stderr = sys.__stderr__

    ip = load_ip()
    print("[1] sdk_init()", flush=True)
    sdk.sdk_init()
    print(f"[1] sdk_version={sdk.sdk_version()}", flush=True)

    scanner = None
    try:
        print("[2] search()", flush=True)
        with contextlib.redirect_stdout(io.StringIO()):
            scanners = sdk.search(800, protocol=sdk.kSERVICE)
        print(f"[2] found scanners: {len(scanners)}", flush=True)

        for sc in scanners:
            info = sdk.get_info(sc, sdk.kSERVICE)
            found_ip = normalize_ip(info.get("user_network_ip"))
            if found_ip == ip:
                scanner = sc
                print(f"[3] selected scanner: ip={found_ip}, serial={info.get('fact_general_serial')}, name={info.get('user_general_deviceName')}", flush=True)
                break

        if scanner is None:
            raise RuntimeError(f"Scanner {ip} not found")

        print("[4] connect() ...", flush=True)
        ok = sdk.connect(scanner)
        print(f"[4] connect result: {ok}", flush=True)
        if not ok:
            return

        print("[5] read_params() ...", flush=True)
        ok = sdk.read_params(scanner, protocol=sdk.kSERVICE, timeout=3000)
        print(f"[5] read_params result: {ok}", flush=True)

        p = sdk.get_param(scanner, "user_dump_size")
        dump_size = int(p["value"]) if p else -1
        print(f"[6] user_dump_size={dump_size}", flush=True)

        print("[7] get_dumps_profiles(index=0,count=1) ...", flush=True)
        profs = sdk.get_dumps_profiles(scanner, 0, 1, timeout=30000, protocol=sdk.kSERVICE)
        print(f"[7] got: {0 if not profs else len(profs)}", flush=True)
        if profs:
            hdr = profs[0].get("header") or {}
            dt = int(hdr.get("data_type") or 0)
            print(f"[7] header.data_type={dt} (0x{dt:02X}) proto={hdr.get('proto_version_major')}.{hdr.get('proto_version_minor')}", flush=True)

    except BaseException as e:
        # печатаем в stdout
        print("[EXC]", repr(e), flush=True)
        print(traceback.format_exc(), flush=True)
        raise
    finally:
        try:
            if scanner is not None:
                print("[8] disconnect()", flush=True)
                sdk.disconnect(scanner)
        except Exception as e:
            print("[8] disconnect error:", e, flush=True)
        try:
            print("[9] sdk_cleanup()", flush=True)
            sdk.sdk_cleanup()
        except Exception as e:
            print("[9] cleanup error:", e, flush=True)

if __name__ == "__main__":
    main()
