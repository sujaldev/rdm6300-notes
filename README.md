# Flashing Custom Firmware on the RDM6300 Using an Arduino UNO

This repository serves as documentation for my attempts at flashing custom firmware written by
[Liviu Istrate](https://www.blogger.com/profile/15953813368190792312) to the RDM6300 module to enable writing
capabilities on an otherwise read-only module. Except I'm using an Arduino UNO instead of a barebones ATMega328P chip.

## Making a C2 Programmer Using an Arduino UNO

[Original Article](https://www.programming-electronics-diy.xyz/2024/03/c2-programmer.html)

To compile the firmware provided in the `programmer-fw` directory of this repository, you'll need to install some
packages. On Fedora, they are:

```bash
sudo dnf install avr-gcc avr-binutils avr-libc avrdude
```

Then execute the following (make sure to plug in your Arduino UNO):

```bash
cd programmer-fw

avr-gcc -mmcu=atmega328p -DF_CPU=16000000UL -Os main.c uart.c utils.c C2.c -o programmer-fw.elf
avr-objcopy -O ihex -R .eeprom programmer-fw.elf programmer-fw.hex
avrdude -c arduino -p atmega328p -P <your-device-path> -b 115200 -U flash:w:programmer-fw.hex:i
```

This will build and upload the programmer firmware to the Arduino board.

To verify everything works as expected, run `screen <your-device-path> 115200` and press the reset button on the UNO and
check if "C2 Programmer v1.0" is printed.

## Flashing the Custom Firmware

[Original Article](https://www.programming-electronics-diy.xyz/2024/07/custom-rdm6300-firmware-rfid.html)

### ScriptCommunicator Setup

Download and extract
[ScriptCommunicator](https://github.com/szieke/ScriptCommunicator_serial-terminal#downloads-release-0611). Then run the
following in the extracted directory:

```
./ScriptCommunicator.sh "/path/to/cloned/repo/c2-programmer/C2 Programmer.sce"
```

## Circuit

![circuit](./diagrams/circuit.png)

| Arduino UNO Pin | RDM6300 Pin |
|:---------------:|:-----------:|
|       5V        |     5V      |
|       GND       |     GND     |
|       A0        |     C2D     |
|       A1        |    C2CK     |

Hook up the Arduino UNO to the RDM6300 as shown above.

> [!WARNING]
> Now at this step, you might discover (
> [as I did](https://www.reddit.com/r/AskElectronics/comments/1pc8evw/how_to_identify_a_blank_mcu_from_a_rdm6300_clone/)
> ), that the RDM6300 module you have doesn't have the C8051F330 microcontroller or that the supposedly C2D pin on the
> microcontroller is not connected to anything. I have not been able to identify what microcontroller is present on the
> the particular RDM6300 module I have, but you might have better luck if you have the required tools.
