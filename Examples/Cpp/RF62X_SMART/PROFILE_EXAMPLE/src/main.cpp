#include <algorithm>
#include <iomanip>
#include <iostream>

#include "rf62Xsdk.h"
#include "rf62Xtypes.h"

using namespace SDK::SCANNERS::RF62X;

static void print_profile_info(const std::shared_ptr<profile2D>& profile)
{
    const auto& header = profile->getHeader();
    const auto data_type = static_cast<PROFILE_DATA_TYPES>(header.data_type);
    const bool raw = data_type == PROFILE_DATA_TYPES::PIXELS;
    const bool table = data_type == PROFILE_DATA_TYPES::PROFILE;
    const bool polynomial = data_type == PROFILE_DATA_TYPES::PROFILE_POLYNOMIAL;

    std::cout << "Profile information:\n"
              << "* Protocol version   : " << unsigned(header.proto_version_major)
              << '.' << unsigned(header.proto_version_minor) << '\n'
              << "* Data type marker   : 0x" << std::hex << unsigned(header.data_type) << '\n'
              << "* Flags              : 0x" << unsigned(header.flags)
              << std::dec << " (intensity " << ((header.flags & 0x01) ? "present" : "absent") << ")\n"
              << "* Device ID          : " << header.device_type << '\n'
              << "* Serial number      : " << header.serial_number << '\n'
              << "* System time (ns)   : " << header.system_time << '\n'
              << "* Packet counter     : " << header.packet_count << '\n'
              << "* Measurement counter: " << header.measure_count << '\n'
              << "* Hardware offset    : " << unsigned(header.hardware_params_offset) << " bytes\n"
              << "* Data offset        : " << unsigned(header.data_offset) << " bytes\n"
              << "* Payload size      : " << header.payload_size << " bytes\n"
              << "* Bytes per point   : " << unsigned(header.bytes_per_point) << '\n'
              << "* Exposure time (ns): " << header.exposure_time << '\n'
              << "* Laser value       : " << header.laser_value << '\n'
              << "* Step counter (IN1): " << header.step_count << '\n'
              << "* DIR (STEP/DIR)    : " << unsigned(header.dir) << '\n';

    enum class calibration { unknown, discrete_value, pixels_divider, scaling_factor };
    calibration value = calibration::unknown;
    const char* format = nullptr;
    bool has_alignment = false;

    if (header.proto_version_major == 1)
    {
        switch (header.proto_version_minor)
        {
        case 0:
            switch (data_type)
            {
            case PROFILE_DATA_TYPES::PIXELS:       format = "RAW"; break;
            case PROFILE_DATA_TYPES::PROFILE:      format = "Profile"; break;
            case PROFILE_DATA_TYPES::PIXELS_INTRP: format = "RAW, interpolated"; break;
            case PROFILE_DATA_TYPES::PROFILE_INTRP: format = "Profile, interpolated"; break;
            default: break;
            }
            if (format)
                value = calibration::discrete_value;
            break;
        case 1:
            if (raw || table)
            {
                format = raw ? "RAW" : "Table profile";
                value = calibration::discrete_value;
            }else if (polynomial)
            {
                format = "Polynomial profile";
                value = calibration::scaling_factor;
            }
            break;
        case 2:
            if (raw || table)
            {
                format = raw ? "RAW" : "Table profile";
                value = calibration::discrete_value;
                has_alignment = true;
            }else if (polynomial)
            {
                format = "Polynomial profile";
                value = calibration::scaling_factor;
            }
            break;
        case 3:
            if (raw || table)
            {
                format = raw ? "RAW" : "Table profile";
                value = calibration::pixels_divider;
                has_alignment = true;
            }else if (polynomial)
            {
                format = "Polynomial profile";
                value = calibration::scaling_factor;
            }
            break;
        case 4:
            if (raw)
            {
                format = "RAW";
                value = calibration::discrete_value;
                has_alignment = true;
            }else if (polynomial)
            {
                format = "Metric";
                value = calibration::scaling_factor;
            }
            if (format)
            {
                std::cout << "* Step counter (IN2): " << profile->getStepCount2() << '\n'
                          << "* Interpolation     : " << ((header.flags & 0x02) ? "on" : "off") << '\n';
            }
            break;
        default:
            break;
        }
    }

    if (format)
    {
        std::cout << "* Profile format    : " << format << '\n'
                  << "* ZMR              : " << header.zmr << '\n'
                  << "* XEMR             : " << header.xemr << '\n';
        switch (value)
        {
        case calibration::discrete_value:
            std::cout << "* Discrete value   : " << header.discrete_value << '\n';
            break;
        case calibration::pixels_divider:
            std::cout << "* Pixels divider (C++ header): " << header.discrete_value << '\n';
            break;
        case calibration::scaling_factor:
            std::cout << "* Scaling factor   : " << header.scaling_factor << '\n';
            break;
        case calibration::unknown:
            break;
        }
        if (has_alignment)
            std::cout << "* Sensor alignment : " << header.alignment_with_sensor << '\n';
    }else
    {
        std::cout << "* Profile format    : unsupported version or data type\n";
    }

    const auto& pixels = profile->getPixels();
    const auto& points = profile->getPoints();
    const auto& intensity = profile->getIntensity();
    std::cout << "* RAW samples      : " << pixels.size() << '\n'
              << "* X/Z points       : " << points.size() << '\n'
              << "* Intensity values : " << intensity.size() << '\n';

    constexpr size_t preview_count = 5;
    if (!pixels.empty())
    {
        std::cout << "* First RAW samples:";
        for (size_t i = 0; i < std::min(preview_count, pixels.size()); ++i)
            std::cout << ' ' << pixels[i];
        std::cout << '\n';
    }
    if (!points.empty())
    {
        std::cout << "* First X/Z points (mm):";
        for (size_t i = 0; i < std::min(preview_count, points.size()); ++i)
            std::cout << " (" << points[i].x << ", " << points[i].z << ')';
        std::cout << '\n';
    }
    if (!intensity.empty())
    {
        std::cout << "* First intensity values:";
        for (size_t i = 0; i < std::min(preview_count, intensity.size()); ++i)
            std::cout << ' ' << unsigned(intensity[i]);
        std::cout << '\n';
    }
}

int main()
{
    std::cout << "#########################################"  << std::endl;
    std::cout << "#                                       #"  << std::endl;
    std::cout << "#         Profile Example v2.x.x        #"  << std::endl;
    std::cout << "#                                       #"  << std::endl;
    std::cout << "#########################################\n"<< std::endl;

    // Initialize sdk library
    sdk_init();

    // Print return rf62X sdk version
    std::cout << "SDK version: " << sdk_version()                << std::endl;
    std::cout << "========================================="     << std::endl;


    // Create value for scanners vector's type
    std::vector<std::shared_ptr<rf627smart>> list;
    // Search for rf627smart devices over network
    list = rf627smart::search();

    // Print count of discovered rf627smart in network by Service Protocol
    std::cout << "Was found\t: " << list.size()<< " RF627 v2.x.x"<< std::endl;
    std::cout << "========================================="     << std::endl;


    // Iterate over all discovered scanners in network, connect to each of them,
    // get a profile and print its header and a sample of its data.
    for (size_t i = 0; i < list.size(); i++)
    {
        std::shared_ptr<rf627smart> scanner = list[i];
        std::shared_ptr<hello_info> info = scanner->get_info();

        // Print information about the scanner to which the profile belongs.
        std::cout << "\n\nID scanner's list: " << i              << std::endl;
        std::cout << "-----------------------------------------" << std::endl;
        std::cout << "Device information: "                      << std::endl;
        std::cout << "* Name  \t: "   << info->device_name()     << std::endl;
        std::cout << "* Serial\t: "   << info->serial_number()   << std::endl;
        std::cout << "* IP Addr\t: "  << info->ip_address()      << std::endl;

        // Establish connection to the RF627 device by Service Protocol.
        bool is_connected = scanner->connect();
        if (!is_connected)
            continue;

        // Get profile from scanner's data stream by Service Protocol.
        const bool zero_points = true;
        const bool realtime = true;
        const auto profile = scanner->get_profile2D(zero_points, realtime);

        if (profile)
        {
            print_profile_info(profile);
            std::cout << "Profile was successfully received!"        <<std::endl;
            std::cout << "-----------------------------------------" <<std::endl;
        }else
        {
            std::cout << "Profile was not received!"                 <<std::endl;
            std::cout << "-----------------------------------------" <<std::endl;
        }

        // Disconnect from scanner.
        scanner->disconnect();
    }

    // Cleanup resources allocated with sdk_init()
    sdk_cleanup();
    return 0;
}


























