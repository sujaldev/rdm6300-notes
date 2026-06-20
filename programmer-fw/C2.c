/*___________________________________________________________________________________________________

Title:	C2.c v1.0
Part of C2 Programmer
_____________________________________________________________________________________________________*/


/* ----------------------------- LICENSE - GNU GPL v3 -----------------------------------------------

* This license must be included in any redistribution.

* Copyright (c) March 2024 Liviu Istrate, www.programming-electronics-diy.xyz (istrateliviu24@yahoo.com)

* Project URL: https://www.programming-electronics-diy.xyz/2024/03/c2-programmer.html

* This program is free software: you can redistribute it and/or modify
* it under the terms of the GNU General Public License as published by
* the Free Software Foundation, either version 3 of the License, or
* (at your option) any later version.

* This program is distributed in the hope that it will be useful,
* but WITHOUT ANY WARRANTY; without even the implied warranty of
* MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
* GNU General Public License for more details.

* You should have received a copy of the GNU General Public License
* along with this program. If not, see <https://www.gnu.org/licenses/>.

--------------------------------- END OF LICENSE --------------------------------------------------*/

#include "C2.h"

/*________________________________________________________________________
	Globals
_________________________________________________________________________*/
uint8_t PI_Initialized = 0;
uint8_t deviceID = 0;
uint8_t FPDAT_addr = 0;
uint16_t pageSize = 0;
uint32_t bytesWritten = 0;

/*-----------------------------------------------------------------------------
Device-Specific Programming Sequences
Flash Timing, Voltage Regulator Initialization, VDD Monitor Initialization, Oscillator Initialization
[SFR address, value]
------------------------------------------------------------------------------*/
void devSpecificProgSeq(uint8_t devID){
	switch(devID){
		// F30x
		case 0x04:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x07);
		break;
		
		// F31x
		case 0x08:
			// Oscillator Initialization
			WriteDirect(0xEF, 0x00);
			WriteDirect(0xB2, 0x83);
		break;
		
		// F32x
		case 0x09:
		// F326/7
		case 0x0D:
		// F33x
		case 0x0A:
		// F336/7
		case 0x14:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// F34x
		case 0x0F:
			// Flash Timing
			SFR_Write(0xB6, 0x90);
		
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0x80);
			SFR_Write(0xEF, 0x02);
		
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// F35x
		case 0x0B:
			// Flash Timing
			SFR_Write(0xB6, 0x10);
		
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// F36x
		case 0x12:
			// Flash Timing
			WriteDirect (0xA7, 0x0F);
			WriteDirect (0x84, 0x00);
			WriteDirect (0xA7, 0x00);
			WriteDirect (0xB6, 0x00);
		
			// Oscillator Initialization
			WriteDirect(0xA7,0x0F);
			WriteDirect(0xB7, 0x83);
			WriteDirect(0xA7, 0x00);
		break;
		
		// F39x/F37x
		case 0x2B:
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0x80);
			SFR_Write(0xEF, 0x02);
		
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// F41x
		case 0x0C:
			// Flash Timing
			SFR_Write(0xB6, 0x10);
		
			// Voltage Regulator Initialization
			SFR_Write(0xC9, 0x10);
		
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0xA0);
			SFR_Write(0xEF, 0x02);
		
			// Oscillator Initialization
			SFR_Write(0xB2, 0x87);
		break;
		
		// F50x/F51x
		case 0x1C:
			// VDD Monitor Initialization
			WriteDirect(0xFF, 0xA0);
			_delay_us(100); // Delay 100 ?s
			WriteDirect(0xEF, 0x02);
		
			// Oscillator Initialization
			WriteDirect(0xA7, 0x0F);
			WriteDirect(0xA1, 0xC7);
			WriteDirect(0x8F, 0x00);
			WriteDirect(0xA7, 0x00);
		break;
		
		// F52x/F53x
		case 0x11:
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0xA0);
		
			// Oscillator Initialization
			SFR_Write(0xB2, 0x87);
		break;
		
		// F54x/F55x/F56x/F57x
		case 0x22:
			// VDD Monitor Initialization
			WriteDirect(0xFF, 0xA0);
			_delay_us(100); // Delay 100 ?s
			WriteDirect(0xEF, 0x02);
		
			// Oscillator Initialization
			WriteDirect(0xA7, 0x0F);
			WriteDirect(0xA1, 0xC7);
			WriteDirect(0x8F, 0x00);
			WriteDirect(0xA7, 0x00);
		break;
		
		// F58x/F59x
		case 0x20:
			// Flash Timing
			WriteDirect(0xB6, 0x02);
		
			// VDD Monitor Initialization
			WriteDirect(0xFF, 0xA0);
			_delay_us(100); // Delay 100 ?s
			WriteDirect(0xEF, 0x02);
		
			// Oscillator Initialization
			WriteDirect(0xA7, 0x0F);
			WriteDirect(0xA1, 0xC7);
			WriteDirect(0xA7, 0x00);
		break;
		
		// F70x/F71x
		case 0x1E:
			// Oscillator Initialization
			WriteDirect(0xA7, 0x0F);
			WriteDirect(0xA9, 0x83);
			WriteDirect(0xBD, 0x00);
			WriteDirect(0xA7, 0x00);
		break;
		
		// F80x/F81x/F82x/F83x
		case 0x23:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// EFM8BB1/F85x/F86x
		case 0x30:
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0x80);
			_delay_us(5); // Delay 5 ?s
			SFR_Write(0xEF, 0x02);
		
			// Oscillator Initialization
			SFR_Write(0xA9, 0x00);
		break;
		
		// F90x/F91x
		case 0x1F:
			// Oscillator Initialization
			WriteDirect(0xA7, 0x00);
			WriteDirect(0xB2, 0x8F);
			WriteDirect(0xA9, 0x00);
		break;
		
		// F92x/F93x/EFM8SB2
		case 0x16:
			// Oscillator Initialization
			WriteDirect(0xA7, 0x00);
			WriteDirect(0xB2, 0x8F);
			WriteDirect(0xA9, 0x00);
		break;
		
		// F96x
		case 0x2A:
			// Flash Timing
			WriteDirect(0xA7, 0x0F);
			WriteDirect(0xB6, 0x00);
			WriteDirect(0xA7, 0x00);
		
			// VDD Monitor Initialization
			WriteDirect(0xFF, 0x88);
			WriteDirect(0xEF, 0x02);
		
			// Oscillator Initialization
			WriteDirect(0xA7, 0x00);
			WriteDirect(0xA9, 0x04);
		break;
		
		// EFM8SB1/F99x
		case 0x25:
			// Flash Timing
			WriteDirect(0xB6, 0x40);
		
			// VDD Monitor Initialization
			WriteDirect(0xFF, 0x80);
			WriteDirect(0xEF, 0x02);
		
			// Oscillator Initialization
			WriteDirect(0xA9, 0x04);
		break;
		
		// T60x
		case 0x10:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x07);
		break;
		
		// T606
		case 0x1B:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x07);
		break;
		
		// T61x
		case 0x13:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// T62x/T32x
		case 0x18:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// T622/T623/T326/T327
		case 0x19:
			// Oscillator Initialization
			SFR_Write(0xB2, 0x83);
		break;
		
		// T63x
		case 0x17:
			// Oscillator Initialization
			WriteDirect(0xB2, 0x83);
		break;
		
		// EFM8UB1/EFM8BB2
		case 0x32:
		// EFM8LB1/EFM8BB3
		case 0x34:
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0x80);
			_delay_us(5); // Delay 5 ?s
			SFR_Write(0xEF, 0x02);
		
			// Oscillator Initialization
			SFR_Write(0xA9, 0x00);
		break;
		
		// EFM8UB2/F38x
		case 0x28:
			// Flash Timing
			SFR_Write(0xB6, 0x90);
		
			// VDD Monitor Initialization
			SFR_Write(0xFF, 0x80);
			SFR_Write(0xEF, 0x02);
		
			// Oscillator Initialization
			SFR_Write(0xA9, 0x03);
		break;
	}
}


// Directly writes an SFR
void SFR_Write(uint8_t addr, uint8_t data){
	AddressWrite(addr);
	DataWrite(data);	
}


// Directly reads an SFR
uint8_t SFR_Read(uint8_t addr){
	AddressWrite(addr);
	return DataRead();	
}


// Allows writes to SFRs on devices that have SFR Paging and ensures that the SFR page is managed correctly
void WriteDirect(uint8_t addr, uint8_t data){
	AddressWrite(FPDAT_addr);
	PI_WriteCommand(0x0A);			// Direct write
	PI_ReadData();					// 0x0D indicates success, all other return values are errors
	PI_WriteCommand(addr);
	PI_WriteCommand(0x01);
	PI_WriteCommand(data);
}


// Allows reads from SFRs on devices that have SFR Paging and ensures that the SFR page is managed correctly
uint8_t ReadDirect(uint8_t addr){
	AddressWrite(FPDAT_addr);
	PI_WriteCommand(0x09);			// Direct read
	PI_ReadData();					// 0x0D indicates success, all other return values are errors
	PI_WriteCommand(addr);
	PI_WriteCommand(0x01);
	return PI_ReadData();
}


void PI_Initialize(void){
	// The PI must be initialized with the following sequence:
	// 1. Drive C2CK low.
	C2CK_PORT &= ~(1 << C2CK_PIN);
	C2CK_DDR |= (1 << C2CK_PIN);
	
	// 2. Wait at least 20 us.
	_delay_us(20);
	
	// 3. Drive C2CK high.
	C2CK_PORT |= (1 << C2CK_PIN);
	
	// 4. Wait at least 2 us.
	_delay_us(2);
	
	// 5. Perform an Address Write instruction targeting the FPCTL register (0x02).
	AddressWrite(0x02);
	
	// 6. Perform a Data Write instruction sending a value of 0x02.
	DataWrite(0x02);
	
	// 7. Perform a Data Write instruction sending a value of 0x04 to halt the core.
	DataWrite(0x04);
	
	// 8. Perform a Data Write instruction sending a value of 0x01.
	DataWrite(0x01);
	
	// 9. Wait at least 20 ms.
	_delay_ms(20);
	
	// Set to input high
	C2CK_DDR &= ~(1 << C2CK_PIN);
}


// Writes a command to the PI
uint8_t PI_WriteCommand(uint8_t command){
	DataWrite(command);
	uint8_t status = Poll_InBusy();
	if(status) return 1; // com error
	return 0;
}


// Reads data from the PI
uint8_t PI_ReadData(void){
	Poll_OutReady();
	return DataRead();
}


void AddressWrite(uint8_t addr){
	// Disable interrupts.
	cli();
	
	// Turn the C2CK driver on.
	// Strobe C2CK. This will generate the START field and forces the C2D pin on the target device to become an input.
	C2CK_Strobe();
	
	// Turn on the C2D driver.
	// Force C2D high. This sets C2D for the 2-bit INS field, and the Address Write instruction is 11b.
	C2D_PORT |= (1 << C2D_PIN);
	C2D_DDR |= (1 << C2D_PIN);
	
	// Strobe C2CK. This transfers the first bit of the INS field.
	C2CK_Strobe();
	
	// Strobe C2CK. This transfers the second bit of the INS field.
	C2CK_Strobe();
	
	// Force C2D to each bit of the address value being written to ADDRESS (starting with bit 0) and strobe C2CK for each bit.
	for(uint8_t i = 0; i < 8; i++){
		if(addr & 1){
			C2D_PORT |= (1 << C2D_PIN);
		}else{
			C2D_PORT &= ~(1 << C2D_PIN);
		}
		
		addr >>= 1;
		C2CK_Strobe();
	}
	
	// Turn off the C2D driver. This prepares C2D to possibly become an output from the target device.
	C2D_DDR &= ~(1 << C2D_PIN);
	C2D_PORT |= (1 << C2D_PIN);
	
	// Strobe C2CK to generate the STOP field.
	C2CK_Strobe();
	
	// (Optional) Turn off the C2CK driver.
	C2CK_PORT |= (1 << C2CK_PIN);
	C2CK_DDR &= ~(1 << C2CK_PIN);
	
	// Re-enable interrupts.
	sei();
}


uint8_t AddressRead(void){
	// To read the status code from a target device's ADDRESS register:
	// Disable interrupts.
	cli();
	
	// Turn the C2CK driver on.
	// Strobe C2CK. This will generate the START field and forces the C2D pin on the target device to become an input.
	C2CK_Strobe();
	
	// Turn on the C2D driver.
	// Force C2D low. This sets C2D for the first part of the 2-bit INS field, and the Address Read instruction is 01b.
	C2D_PORT &= ~(1 << C2D_PIN);
	C2D_DDR |= (1 << C2D_PIN);
	
	// Strobe C2CK. This transfers the first bit of the INS field.
	C2CK_Strobe();
	
	// Force C2D high. This sets C2D for the second part of the 2-bit INS field.
	C2D_PORT |= (1 << C2D_PIN);
	
	// Strobe C2CK. This transfers the second bit of the INS field.
	C2CK_Strobe();
	
	// Turn off the C2D driver. This prepares C2D to become an output from the target device.
	C2D_DDR &= ~(1 << C2D_PIN);
	C2D_PORT |= (1 << C2D_PIN);
	
	// Strobe C2CK and read C2D from the target device. The device will return the 8-bit status code returned from an Address Read
	// instruction bit by bit starting with bit 0. C2CK must be strobed after each read of C2D.
	uint8_t data = 0;

	for(uint8_t i = 0; i < 8; i++){
		C2CK_Strobe();
		if(C2D_PORT_PINS & (1 << C2D_PIN)){
			data |= (1 << i);	
		}
	}
	
	// Strobe C2CK to generate the STOP field.
	C2CK_Strobe();
	
	// (Optional) Turn off the C2CK driver.
	C2CK_PORT |= (1 << C2CK_PIN);
	C2CK_DDR &= ~(1 << C2CK_PIN);
	
	// Re-enable interrupts.
	sei();
	
	return data;
}


void DataWrite(uint8_t data){
	// Disable interrupts.
	cli();
	
	// Turn on the C2CK driver.
	// Strobe C2CK. This will generate the START field and forces the C2D pin on the target device to become an input.
	C2CK_Strobe();
	
	// Turn on the C2D driver.
	// Force C2D high. This sets C2D for the first part of the 2-bit INS field, and the Data Write instruction is 10b.
	C2D_DDR |= (1 << C2D_PIN);
	C2D_PORT |= (1 << C2D_PIN);
	
	// Strobe C2CK. This transfers the first bit of the INS field.
	C2CK_Strobe();
	
	// Force C2D low. This sets C2D for the second part of the 2-bit INS field.
	C2D_PORT &= ~(1 << C2D_PIN);
	
	// Strobe C2CK. This transfers the second bit of the INS field.
	C2CK_Strobe();
	
	// Leave C2D low. This is the start of the LENGTH field, which will be 00b in this example.
	// Strobe C2CK to start the LENGTH field.
	C2CK_Strobe();
	
	// Strobe C2CK to finish transferring the LENGTH field.
	C2CK_Strobe();
	
	// Force C2D to each bit of the data value being written to the data register (starting with bit 0) and strobe C2CK for each bit.
	for(uint8_t i = 0; i < 8; i++){
		if(data & 1){
			C2D_PORT |= (1 << C2D_PIN);
		}else{
			C2D_PORT &= ~(1 << C2D_PIN);
		}
		
		data = data >> 1;
		C2CK_Strobe();
	}
	
	// Turn off the C2D driver. This prepares C2D to become an output from the target device.
	C2D_DDR &= ~(1 << C2D_PIN);
	C2D_PORT |= (1 << C2D_PIN);
	
	// Strobe C2CK.
	C2CK_Strobe();
	
	// Check C2D for a value of 1b. If C2D becomes 1, the WAIT field is over, as it can contain zero or more 0?s and exactly one 1b.
	// If C2D is not 1b, strobe C2CK and check the status again.
	Poll_Wait();
	
	// At this point, C2D is driving a 1, indicating the end of the WAIT field. Strobe C2CK to generate the STOP field.
	C2CK_Strobe();
	
	// (Optional) Turn off the C2CK driver.
	C2CK_PORT |= (1 << C2CK_PIN);
	C2CK_DDR &= ~(1 << C2CK_PIN);
	
	// Re-enable interrupts.
	sei();
}


uint8_t DataRead(void){
	// Disable interrupts.
	cli();
	
	// Turn on the C2CK driver.
	// Strobe C2CK. This will generate the START field and forces the C2D pin on the target device to become an input.
	C2CK_Strobe();
	
	// Turn on the C2D driver.
	// Force C2D low. This sets C2D for the first part of the 2-bit INS field, and the Data Read instruction is 00b.
	C2D_PORT &= ~(1 << C2D_PIN);
	C2D_DDR |= (1 << C2D_PIN);
	
	// Strobe C2CK to transfer the first bit of the INS field.
	C2CK_Strobe();
	
	// Strobe C2CK to transfer the second bit of the INS field.
	C2CK_Strobe();
	
	// Leave C2D low. This is the start of the LENGTH field, which will be 00b in this example.
	// Strobe C2CK to start the LENGTH field.
	C2CK_Strobe();
	
	// Strobe C2CK to finish transferring the LENGTH field.
	C2CK_Strobe();
	
	// Turn off the C2D driver. This prepares C2D to become an output from the target device.
	C2D_DDR &= ~(1 << C2D_PIN);
	C2D_PORT |= (1 << C2D_PIN);
	
	// Strobe C2CK.
	C2CK_Strobe();
	
	// Check C2D for a value of 1b. If C2D becomes 1, the WAIT field is over, as it can contain zero or more 0?s and exactly one 1b.
	// If C2D is not 1b, strobe C2CK and check the status again.
	Poll_Wait();
	
	// At this point, C2D is driving a 1, indicating the end of the WAIT field.
	// Strobe C2CK and read C2D from the target device. The device will return the contents of the data register bit by bit starting with bit 0.
	// C2CK must be strobed after each read of C2D.
	uint8_t data = 0;
	
	for(uint8_t i = 0; i < 8; i++){
		C2CK_Strobe();
		if(C2D_PORT_PINS & (1 << C2D_PIN)){
			data |= (1 << i);
		}
	}
	
	// Strobe C2CK to generate the STOP field.
	C2CK_Strobe();
	
	// (Optional) Turn off the C2CK driver.
	C2CK_PORT |= (1 << C2CK_PIN);
	C2CK_DDR &= ~(1 << C2CK_PIN);
	
	// Re-enable interrupts.	
	sei();
	
	return data;
}


uint8_t Poll_InBusy(void){
	uint16_t timeout = 0xFFFF;
	
	while(AddressRead() & ADDR_STAT_IN_BUSY_bm){
		if(timeout) timeout--;
		else return 1;
	}
	
	return 0;
}


uint8_t Poll_OutReady(void){
	uint16_t timeout = 0xFFFF;
	
	while((AddressRead() & ADDR_STAT_OUT_READY_bm) == 0){
		if(timeout) timeout--;
		else return 1;
	}
	
	return 0;
}


uint8_t Poll_Wait(void){
	uint16_t timeout = 0xFFFF;
	
	// Check C2D for a value of 1b. If C2D becomes 1, the WAIT field is over, as it can contain zero or more 0?s and exactly one 1b.
	// If C2D is not 1b, strobe C2CK and check the status again.
	while(!(C2D_PORT_PINS & (1 << C2D_PIN))){
		C2CK_Strobe();
		if(timeout) timeout--;
		else return 1;
	}
	
	return 0;
}


void ResetDevice(void){
	PI_Initialized = 0;
	
	// Turn the C2CK driver on.
	// Force C2CK low.
	C2CK_PORT &= ~(1 << C2CK_PIN);
	C2CK_DDR |= (1 << C2CK_PIN);
	
	// Wait at least 20 us.
	_delay_us(20);
	
	// Force C2CK high.
	C2CK_PORT |= (1 << C2CK_PIN);
	
	// Wait at least 2 us.
	_delay_us(2);
	
	// (Optional) Turn the C2CK driver off.
	C2CK_DDR &= ~(1 << C2CK_PIN);
}


void C2CK_Strobe(void){
	// Turn the C2CK driver on.
	// C2CK pin - output high
	C2CK_PORT |= (1 << C2CK_PIN);
	C2CK_DDR |= (1 << C2CK_PIN);
	
	// Wait at least 40 ns. This helps ensure C2D data setup time.
	_delay_us(1);
	
	// Force C2CK low. Ensure interrupts are disabled at this point.
	C2CK_PORT &= ~(1 << C2CK_PIN);
	
	// Wait between 80 and 5000 ns.
	_delay_us(5);
	
	// Force C2CK high.
	C2CK_PORT |= (1 << C2CK_PIN);
	
	// Wait at least 120 ns. This helps ensure C2D data valid time.
	_delay_us(1);
}


uint8_t ReadDeviceID(void){
	ResetDevice();
	deviceID = DataRead();
	return deviceID;
}


uint8_t ReadRevID(void){
	ResetDevice();
	AddressWrite(REVID_ADDR);
	return DataRead();
}


uint8_t ReadFlashBlock(uint8_t flash_addr_high, uint8_t flash_addr_low, uint16_t data_length){
	uint8_t status = 0;
	
	// Perform an Address Write with a value of FPDAT
	AddressWrite(FPDAT_addr);
	
	// Perform a Data Write with the Block Read command.
	// Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(FLASH_CMD_BLOCK_READ);

	// Poll on OutReady using Address Read until the bit set.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// Perform a Data Read instruction. A value of 0x0D is okay.
	// 0x0D indicates success, all other return values are errors
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	// Perform a Data Write with the high byte of the address.
	// Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(flash_addr_high);
	
	// Perform a Data Write with the low byte of the address.
	// Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(flash_addr_low);
	
	// Perform a Data Write with the length.
	// Poll on InBusy using Address Read until the bit clears.
	status = PI_WriteCommand(data_length);
	if(status) return ERR_DEVICE_COM_FAILED;
	if(data_length == 0) data_length = 256;
	DataRead(); // discard 0x0D byte

	// Perform a Data Read instruction. This will read the data from the flash. 
	// Repeat step 12 and 13 for each byte specified by the length field.
	for(uint16_t i = 0; i < data_length; i++){
		// Poll on OutReady using Address Read until the bit set.
		status = Poll_OutReady();
		if(status) return ERR_DEVICE_COM_FAILED;
		
		UART_send(&uart0, DataRead());
	}
	
	return 0;
}


uint8_t WriteFlashBlock(uint8_t flash_addr_high, uint8_t flash_addr_low, uint16_t data_length){
	uint8_t status = 0;
	uint8_t byte = 0;
	uint16_t i = 0;
	
	// To program a flash block:
	// 1. Perform an Address Write with a value of FPDAT.
	AddressWrite(FPDAT_addr);
	
	// 2. Perform a Data Write with the Block Write command.
	// 3. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(FLASH_CMD_BLOCK_WRITE);
	
	// 4. Poll on OutReady using Address Read until the bit set.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// 5. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	// 6. Perform a Data Write with the high byte of the address.
	// 7. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(flash_addr_high);
	
	// 8. Perform a Data Write with the low byte of the address.
	// 9. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(flash_addr_low);
	
	// 10. Perform a Data Write with the length.
	// 11. Poll on InBusy using Address Read until the bit clears.
	status = PI_WriteCommand(data_length);
	if(status) return 0;
	if(data_length == 0) data_length = 256;
	
	UART_send(&uart0, COM_READY_FOR_DATA);
	uint32_t timeout = UART_RX_TIMEOUT;
	
	// 12. Perform a Data Write with the data. This will write the data to the flash. Repeat steps 11 and 12 for each byte specified by the	length field.
	for(i = 0; i < data_length; i++){
		timeout = UART_RX_TIMEOUT;
 		
		while(UART_available(&uart0) == false){
			if(timeout) timeout--;
			else return ERR_DEVICE_COM_FAILED;
		}
			
		byte = UART_read(&uart0);
		DataWrite(byte);
		status = Poll_InBusy();
		if(status) return ERR_DEVICE_COM_FAILED;
		bytesWritten++;
	}
	
	// 13. Poll on OutReady using Address Read until the bit set.
	Poll_OutReady();
	
	// 14. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	return 0;
}


uint8_t PageErase(uint8_t page){
	uint8_t status = 0;
	
	// To erase a page of flash:
	// 1. Perform an Address Write with a value of FPDAT.
	AddressWrite(FPDAT_addr);
	
	// 2. Perform a Data Write with the Page Erase command.
	// 3. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(FLASH_CMD_PAGE_ERASE);
	
	// 4. Poll on OutReady using Address Read until the bit set.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// 5. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	// 6. Perform a Data Write with the page number.
	// 7. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(page);
	
	// 8. Poll on OutReady using Address Read until the bit clears.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// 9. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	// 10. Perform a Data Write with the a value of 0x00.
	// 11. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(0x00);
	
	// 12. Poll on OutReady using Address Read until the bit set.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// 13. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	return 0;
}


uint8_t DeviceErase(uint8_t fpdat_addr){
	uint8_t status = 0;
	
	// To erase a flash device:
	// 1. Perform an Address Write with a value of FPDAT.
	AddressWrite(fpdat_addr);
	
	// 2. Perform a Data Write with the Device Erase command.
	// 3. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(FLASH_CMD_DEVICE_ERASE);
	
	// 4. Poll on OutReady using Address Read until the bit set.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// 5. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	// 6. Perform a Data Write with a value of 0xDE.
	// 7. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(0xDE);
	
	// 8. Perform a Data Write with a value of 0xAD.
	// 9. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(0xAD);
	
	// 10. Perform a Data Write with a value of 0xA5.
	// 11. Poll on InBusy using Address Read until the bit clears.
	PI_WriteCommand(0xA5);
	
	// 12. Poll on OutReady using Address Read until the bit set.
	status = Poll_OutReady();
	if(status) return ERR_DEVICE_COM_FAILED;
	
	// 13. Perform a Data Read instruction. A value of 0x0D is okay.
	status = DataRead();
	if(status != 0x0D) return ERR_DEVICE_COM_FAILED;
	
	return 0;
}