/*___________________________________________________________________
	Signal Connections
_____________________________________________________________________*/
UI_openSerialPort.clickedSignal.connect(connectButtonClicked);		// btn - connect/disconnect
UI_btnExit.clickedSignal.connect(exitApp);												// btn - exit
UI_btnReadFlash.clickedSignal.connect(readFlash);								// btn - read flash
UI_btnWriteFlash.clickedSignal.connect(writeFlash);								// btn - write flash
UI_btnEraseDevice.clickedSignal.connect(deviceErase);						// btn - erase device
UI_btnClearConsole.clickedSignal.connect(UI_serialConsole.clear);		// btn - clear console
UI_btnAbout.clickedSignal.connect(aboutWindow);								// btn - about window

UI_topFlashAddr.currentIndexChangedSignal.connect(setTopMemoryAddress);	// set top memory address
UI_memoryAddressStart.textChangedSignal.connect(setMemoryAddressRange); // set memory address range
UI_memoryAddressEnd.textChangedSignal.connect(setMemoryAddressRange); // set memory address range
UI_serialPortList.currentIndexChangedSignal.connect(savePort);
UI_modeProgrammer.clickedSignal.connect(uartBypassOff);
UI_modeSerial.clickedSignal.connect(uartBypassOn);

UI_serialSend.clickedSignal.connect(serialSend);
serialPort.readyReadSignal.connect(serialDataReady);							// COM - data available
dataTimeout.timeoutSignal.connect(taskDone);									// timeout - of data transfer