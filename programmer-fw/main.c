/*___________________________________________________________________________________________________

Title:	main.c v1.0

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

// See https://www.programming-electronics-diy.xyz/2024/01/defining-fcpu.html
#ifndef F_CPU
	#warning	"F_CPU not defined. Define it in project properties."

#elif F_CPU != 16000000
	#warning	"Wrong F_CPU frequency!"
#endif

#include "C2.h"


int main(void){
	//DDRD |= 1 << PD1;
	//PORTD &= ~(1 << PD1);
	
	// C2D pin - input low
	C2D_PORT &= ~(1 << C2D_PIN);
	C2D_DDR &= ~(1 << C2D_PIN);
	
	// C2CK pin - output low
	// Start device in reset mode in case it's transmitting via UART
	C2CK_PORT &= ~(1 << C2CK_PIN);
	C2CK_DDR |= (1 << C2CK_PIN);
	
	uint8_t task = 0;
	uint8_t PI_initialized = 0;
	uint8_t return_code = 0;
	uint8_t error = 0;
	uint8_t argv[4];
	uint8_t data_length = 0;
	uint8_t address = 0;
	uint8_t value = 0;
	uint8_t flash_addr_high = 0;
	uint8_t flash_addr_low = 0;
	uint8_t page_start = 0;
	uint8_t page_end = 0;
	//bool passive_uart = false;
	
	UART_begin(&uart0, 115200, UART_ASYNC, UART_NO_PARITY, UART_8_BIT);
	UART_sendString(&uart0, "C2 Programmer v1.0\n");
	
    while(1){
		if(UART_available(&uart0)){
			task = UART_read(&uart0);
			
			switch(task){
				// Read device ID
				case COM_READ_DEVICEID:
					FPDAT_addr = 0;
					PI_initialized = 0;
					UART_sendHex8(&uart0, ReadDeviceID());
					UART_send(&uart0, '\n');
				break;
				
				// Read Revision ID
				case COM_READ_REVID:
					UART_sendHex8(&uart0, ReadRevID());
					UART_send(&uart0, '\n');
				break;
				
				// Receive device specific data and initialize device
				case COM_INIT_DEVICE:
					if(UART_readBytes(&uart0, argv, 3) == 3){
						FPDAT_addr = argv[0];
						pageSize = argv[1] << 8;
						pageSize |= argv[2];
						
						if(FPDAT_addr && deviceID && pageSize){
							return_code = 1;
						}else{
							error = ERR_ICORRECT_ARGUMENTS;
						}
					}else{
						error = ERR_ICORRECT_ARGUMENTS;
					}
				break;
				
				case COM_RELEASE_DEVICE:
					// After PI initialization the device is held in reset
					// until a reset command is issued
					ResetDevice();
					PI_initialized = 0;
				break;
				
				
				// Read flash block
				case COM_READ_FLASH:
					if(PI_initialized == 0){
						// Initialize the device with device specific settings.
						// This function needs device ID and FPDAT address to be set.
						// Reset must be issued to exit PI mode.
						ResetDevice();
						PI_Initialize();
						devSpecificProgSeq(deviceID);
						PI_initialized = 1;
					}
					
					if(UART_readBytes(&uart0, argv, 3) == 3){
						flash_addr_high = (argv[0]);
						flash_addr_low = argv[1];
						data_length = argv[2];
						return_code = ReadFlashBlock(flash_addr_high, flash_addr_low, data_length);
						if(return_code) error = ERR_DEVICE_COM_FAILED;
						
					}else{
						error = ERR_ICORRECT_ARGUMENTS;
					}
				break;
				
				
				case COM_WRITE_FLASH_START:
					bytesWritten = 0;
					if(PI_initialized == 0){
						ResetDevice();
						PI_Initialize();
						devSpecificProgSeq(deviceID);
						PI_initialized = 1;
					}
					
					if(UART_readBytes(&uart0, argv, 2) == 2){
						page_start = argv[0];
						page_end = argv[1];
						if(page_start > page_end){
							error = ERR_ICORRECT_ARGUMENTS;
							break;
						}
						
						for(uint8_t i = page_start; i <= page_end; i++){
							return_code = PageErase(i);
							if(return_code){
								error = ERR_DEVICE_COM_FAILED;
								break;
							}else{
								return_code = 1;
							}
						}

					}else{
						error = ERR_ICORRECT_ARGUMENTS;
					}
				break;
				
				
				// Write flash block
				case COM_WRITE_FLASH:
					if(UART_readBytes(&uart0, argv, 3) == 3){
						flash_addr_high = argv[0];
						flash_addr_low = argv[1];
						data_length = argv[2];
						return_code = WriteFlashBlock(flash_addr_high, flash_addr_low, data_length);
						if(return_code) error = ERR_DEVICE_COM_FAILED;
						else UART_send(&uart0, COM_READY_FOR_DATA);
						return_code = 0; // don't send ok response
					}else{
						error = ERR_ICORRECT_ARGUMENTS;
					}
				break;
				
				
				case COM_WRITE_FLASH_END:
					UART_sendInt(&uart0, bytesWritten); // return number of bytes written
					UART_send(&uart0, '\n');
				break;
				
				
				case COM_WRITE_SFR:
					if(UART_readBytes(&uart0, argv, 2) == 2){
						address = argv[0];
						value = argv[1];
						SFR_Write(address, value);
						return_code = 1;
					}else{
						error = ERR_ICORRECT_ARGUMENTS;
					}
				break;
				
				case COM_WRITE_SFR_DIRECT:
					if((UART_readBytes(&uart0, argv, 2) == 2)){
						if(PI_initialized == 0){
							ResetDevice();
							PI_Initialize();
							devSpecificProgSeq(deviceID);
							PI_initialized = 1;
						}
						
						address = argv[0];
						value = argv[1];
						WriteDirect(address, value);
						return_code = 1;
					}else{
						error = ERR_ICORRECT_ARGUMENTS;
					}
				break;
				
				case COM_DEVICE_ERASE:
					if(PI_initialized == 0){
						ResetDevice();
						PI_Initialize();
						devSpecificProgSeq(deviceID);
						PI_initialized = 1;
					}
				
					if(UART_readBytes(&uart0, argv, 4) == 4){
						FPDAT_addr = argv[0];
						if((argv[1] != 0xDE) || (argv[2] != 0xAD) || (argv[3] != 0xA5)){
							error = ERR_ICORRECT_ARGUMENTS;
						}else{
							return_code = DeviceErase(FPDAT_addr);
							if(return_code) error = ERR_DEVICE_COM_FAILED;
							else return_code = 1;
						}
					}
				break;
				
				case COM_UART_BYPASS_ON:
					// Disable the TX pin so the target device can transmit to PC
					*uart0.uart_reg->UART_UCSRB &= ~ (1 << uart0.uart_reg->UART_UCSRB_TXEN);
					return_code = 0;
				break;
				
				case COM_UART_BYPASS_OFF:
					*uart0.uart_reg->UART_UCSRB |= (1 << uart0.uart_reg->UART_UCSRB_TXEN);
					return_code = 0;
				break;
				
				default:
					error = ERR_CMD_NOT_RECOGNISED;
			}
			
			
			task = 0;
			if(error){
				UART_sendString(&uart0, "ERR");
				UART_send(&uart0, error);
				UART_send(&uart0, '\n');
				return_code = 0;
				error = 0;
				// Discard potential incoming commands that could create
				// a loop of commands and error responds.
				while(UART_available(&uart0)){
					UART_read(&uart0);	
				}
			}else{
				if(return_code){
					return_code = 0;
					UART_sendString(&uart0, "OK\n");
				}
			}
		}
    }
}

