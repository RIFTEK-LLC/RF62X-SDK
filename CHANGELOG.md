# Changelog

## [Unreleased]

## [2.30.0] - 2026-12-30
### Added
- C++: access values, defaults, bounds and steps without explicit template arguments. Use `ParamValue` for checked arithmetic, comparisons, bit masks, strings and array access.
- Documentation: switch between C++, C# and Python examples for reading, editing and writing device parameters.

### Fixed
- Core: match full parameter names, handle narrow unsigned types and sets, and release discovery and scanner resources.
- Core and C++: validate live profiles and dumps, propagate calibration read failures and preserve separate X and Z coefficients in V6 tables.
- C++ and C#: return the recorded profile count after stopping a dump.
- C#: release native parameter and command buffers and guard profile and parameter locks on error paths.

## [1.3.1] - 2020-04-13
### Added
- Google tests (Gtest) for SDK

### Removed
- Removed dependency in core-lib from struct sockaddr_in and changed it to ip addr and port

### Fixed
- Fixed bug with request and response on hello packet
- Fixed ntoh and hton methods into core library

## [1.3.0] - 2020-04-10
### Added
- Added the ability to get information about the device from the hello package 
(does not require the connection to the device):
  - General information:
    * Device name
    * Serial number
    * IP address
    * MAC address
    * Profile port
    * Service port
  - Working ranges:
    * Zsmr
    * Zmr
    * Xsmr
    * Xemr
  - Versions:
    * Firmware
    * Hardware
- Added new methods of getting additional information about scanners to examples of searching.
- Added new methods of setting scanner's parameter to examples with parameterization.

### Changed
- Changed returned value type of core_version() function from uint32_t to char*
- Changed returned value type of sdk_version() function from uint32_t to std::string

### Removed

### Fixed
