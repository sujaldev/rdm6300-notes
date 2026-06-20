/*___________________________________________________________________________________________________

Title:		C2.h v1.0
	
Created:	2024-02-12

Description:
	Programmer for Silicon Labs microcontrollers via the C2 interface.
	
	For complete details visit:
	https://www.programming-electronics-diy.xyz/2024/03/c2-programmer.html

Author:
 	Liviu Istrate
	istrateliviu24@yahoo.com
	www.programming-electronics-diy.xyz

Donate:
	If you find this useful consider a small donation at:
	paypal.me/alientransducer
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


/* ----------------------------- CHANGELOG -----------------------------------------------------------
	v1.0
		05-03-2024:
		- firmware release date
-----------------------------------------------------------------------------------------------------*/


#ifndef C2_H_
#define C2_H_

#include <avr/io.h>
#include <util/delay.h>
#include <util/atomic.h>
#include "uart.h"

/*________________________________________________________________________
	I/O
_________________________________________________________________________*/
#define C2D_PORT				PORTC
#define C2D_DDR					DDRC
#define C2D_PIN					PC0
#define C2D_PORT_PINS			PINC

#define C2CK_PORT				PORTC
#define C2CK_DDR				DDRC
#define C2CK_PIN				PC1

/*________________________________________________________________________
	System Macros
_________________________________________________________________________*/
/* C2 Instructions */
#define INS_DATA_READ				0x00
#define INS_DATA_WRITE				0x01
#define INS_ADDRESS_READ			0x02
#define INS_ADDRESS_WRITE			0x03

/* C2 Flash Programming Commands */
#define FLASH_CMD_BLOCK_READ		0x06
#define FLASH_CMD_BLOCK_WRITE		0x07
#define FLASH_CMD_PAGE_ERASE		0x08
#define FLASH_CMD_DEVICE_ERASE		0x03

/* C2 Address Register Status Bit Masks */
// The InBusy bit should be polled following any write to FPDAT, 
// and the OutReady bit should be polled before any reads of FPDAT.

// BIT 0: This bit is set to 1 by the PI (Programming Interface) when output data is available in the FPDAT register.
#define ADDR_STAT_OUT_READY_bm		(1 << 0)

// BIT 1: This bit is set to 1 by the C2 Interface following a write to FPDAT. 
// It is cleared to 0 when the PI acknowledges the write to FPDAT.
#define ADDR_STAT_IN_BUSY_bm		(1 << 1)

// BIT 6: This bit is set to 1 when the EPROM encounters an error.
#define ADDR_STAT_EERROR_bm			(1 << 6)

// BIT 7: This bit indicates when the EPROM or Flash is busy completing an operation.
#define ADDR_STAT_EFL_BUSY_bm		(1 << 7)

/* C2 Data registers Address */

// The Device ID register (DEVICEID) is a read-only C2 Data register containing the 8-bit device identifier of the target C2 device.
#define DEVICEID_ADDR				0x00

// The Revision ID register (REVID) is a read-only C2 Data register containing the 8-bit revision identifier of the target C2 device.
#define REVID_ADDR					0x01

/* Interface Commands */
#define COM_READ_DEVICEID			0
#define COM_READ_REVID				1
#define COM_READ_FLASH				2
#define COM_WRITE_FLASH				3
#define COM_READ_EPROM				4
#define COM_WRITE_EPROM				5
#define COM_DEVICE_ERASE			6
#define COM_WRITE_SFR				7
#define COM_WRITE_SFR_DIRECT		8
#define COM_READ_SFR				9
#define COM_READ_SFR_DIRECT			10
#define COM_RELEASE_DEVICE			11
#define COM_INIT_DEVICE				12
#define COM_READY_FOR_DATA			13
#define COM_WRITE_FLASH_START		14
#define COM_WRITE_FLASH_END			15
#define COM_UART_BYPASS_ON			16
#define COM_UART_BYPASS_OFF			17

/* Return Codes */
#define TASK_COMPLETE				'0'
#define ERR_CMD_NOT_RECOGNISED		'1'
#define ERR_DEVICE_COM_FAILED		'2'
#define ERR_ICORRECT_ARGUMENTS		'3'
#define ERR_FPDAT_NOT_SET			'4'
#define ERR_PI_NOT_INITIALIZED		'5'


/*________________________________________________________________________
	Globals
_________________________________________________________________________*/
extern uint8_t PI_Initialized;
extern uint8_t deviceID;
extern uint8_t FPDAT_addr;
extern uint16_t pageSize;
extern uint32_t bytesWritten;

/*________________________________________________________________________
	API
_________________________________________________________________________*/
void devSpecificProgSeq(uint8_t devID);
void SFR_Write(uint8_t addr, uint8_t data);
uint8_t SFR_Read(uint8_t addr);

void WriteDirect(uint8_t addr, uint8_t data);
uint8_t ReadDirect(uint8_t addr);

void PI_Initialize(void);
uint8_t PI_WriteCommand(uint8_t command);
uint8_t PI_ReadData(void);

void AddressWrite(uint8_t addr);
uint8_t AddressRead(void);

void DataWrite(uint8_t data);
uint8_t DataRead(void);

uint8_t Poll_InBusy(void);
uint8_t Poll_OutReady(void);
uint8_t Poll_Wait(void);

void ResetDevice(void);
void C2CK_Strobe(void);

uint8_t ReadDeviceID(void);
uint8_t ReadRevID(void);
uint8_t ReadFlashBlock(uint8_t flash_addr_high, uint8_t flash_addr_low, uint16_t data_length);
uint8_t WriteFlashBlock(uint8_t flash_addr_high, uint8_t flash_addr_low, uint16_t data_length);
uint8_t PageErase(uint8_t page);
uint8_t DeviceErase(uint8_t fpdat_addr);

#endif /* C2_H_ */
