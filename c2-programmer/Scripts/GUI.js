
/*___________________________________________________________________
	GUI at program startup
_____________________________________________________________________*/
function GUIconfig(){
	UI_serialPortList.blockSignals(true);
	
	// Populate widget with serial port names
	for(var i = 0; i < availablePorts.length; i++){
		UI_serialPortList.addItem(availablePorts[i]);
	}

	// Populate list with common top flash memory address
	UI_topFlashAddr.setEnabled(false);
	UI_topFlashAddr.addItem('0x1E00');
	UI_topFlashAddr.addItem('0x1000');
	UI_topFlashAddr.addItem('0x0800');
	UI_topFlashAddr.setToolTip('Maximum flash memory address in hex format as specified in the datasheet', -1);
	UI_btnEraseDevice.setToolTip('Performs a mass erase of the flash memory and erases all pages in the device', -1);
	UI_modeSerial.setToolTip('Disable programming mode and send/receive data from target device over serial UART', -1);
	UI_modeProgrammer.setToolTip('Enable programming mode', -1);
	
	var styleSheet = '#centralWidget {';
	styleSheet += 'background-image: url(' + scriptFile.getScriptFolder() + '/Assets/Material_stainless_steel_01.jpg);'
	styleSheet += 'background-size: auto;';
	styleSheet += '}';
	styleSheet += '#serialConsole { font-size: 12pt}';
	
	UI_centralWidget.setStyleSheet(styleSheet);
}

/*___________________________________________________________________
	Adjust GUI when serial port is connected
_____________________________________________________________________*/
function GUIwhenSerialConnected(){
	UI_openSerialPort.setText('Disconnect');			// btn - connect/disconnect
	UI_serialPortList.setEnabled(false);					// disable COM settings
	UI_topFlashAddr.setEnabled(true);
}

/*___________________________________________________________________
	Adjust GUI when serial port is disconnected
_____________________________________________________________________*/
function GUIwhenSerialDisconnected(){
	UI_openSerialPort.setText('Connect');				// btn - connect/disconnect
	UI_serialPortList.setEnabled(true);					// re-enable COM settings
	UI_progressBar.setMinimum(0);
	UI_progressBar.setMaximum(1);
	UI_progressBar.setValue(0); 								// set progress bar
	UI_textDeviceID.setText('');
	UI_textRevID.setText('');
}

/*___________________________________________________________________
	Adjust GUI when device status is verified
_____________________________________________________________________*/
function GUIwhenDeviceOnline(){
	UI_btnReadFlash.setEnabled(true);					// re-enable buttons
	UI_btnWriteFlash.setEnabled(true);
	UI_btnEraseDevice.setEnabled(true);
	UI_modeProgrammer.setChecked(true);
	UI_modeProgrammer.setEnabled(true);
	UI_modeSerial.setEnabled(true);
	UI_serialSend.setEnabled(true);
	UI_serialInputBox.setEnabled(true);
}

/*___________________________________________________________________
	Adjust GUI when device status is offline
_____________________________________________________________________*/
function GUIwhenDeviceOffline(){
	UI_btnReadFlash.setEnabled(false);					// disable buttons
	UI_btnWriteFlash.setEnabled(false);
	UI_btnEraseDevice.setEnabled(false);
	UI_modeProgrammer.setEnabled(false);
	UI_modeSerial.setEnabled(false);
	UI_serialSend.setEnabled(false);
	UI_serialInputBox.setEnabled(false);
}

/*___________________________________________________________________
	Adjust GUI when a task is active
_____________________________________________________________________*/
function GUIwhenActiveTask(){
	UI_memoryAddressStart.setEnabled(false);
	UI_memoryAddressEnd.setEnabled(false);
	UI_btnReadFlash.setEnabled(false);
	UI_btnWriteFlash.setEnabled(false);
	UI_topFlashAddr.setEnabled(false);
	UI_btnEraseDevice.setEnabled(false);
	UI_modeProgrammer.setEnabled(false);
	UI_modeSerial.setEnabled(false);
	UI_serialSend.setEnabled(false);
	UI_serialInputBox.setEnabled(false);
}

/*___________________________________________________________________
	Adjust GUI when task is idle
_____________________________________________________________________*/
function GUIwhenIdleTask(){
	UI_memoryAddressStart.setEnabled(true);
	UI_memoryAddressEnd.setEnabled(true);
	UI_btnReadFlash.setEnabled(true);
	UI_btnWriteFlash.setEnabled(true);
	UI_topFlashAddr.setEnabled(true);
	UI_btnEraseDevice.setEnabled(true);
	UI_modeProgrammer.setEnabled(true);
	UI_modeSerial.setEnabled(true);
	UI_serialSend.setEnabled(true);
	UI_serialInputBox.setEnabled(true);
}

/*___________________________________________________________________
	About window show/hide
_____________________________________________________________________*/
function aboutWindow(){
	var mainWstr = UI_MainWindow.windowPositionAndSize().split(',');
	var mainWnum = [];
	
	for(var i = 0; i < mainWstr.length; i++){
		mainWnum[i] = Number(mainWstr[i]);
	}
	
	var w = Math.trunc(mainWnum[2] / 2);
	var h = Math.trunc(mainWnum[3] / 1.2);
	var x = Math.trunc(mainWnum[0] + ((mainWnum[2] / 2) - (w / 2)));
	var y = Math.trunc(mainWnum[1] + ((mainWnum[3] / 2.2) - (h / 2)));
	var aboutDim = UI_About.windowPositionAndSize().split(',');
	UI_About.setWindowPositionAndSize([x, y, aboutDim[2], aboutDim[3]].toString());
	
	if(UI_About.isVisible()){
		UI_About.hide();
		UI_About.close();
	}else{
		UI_About.show();
	}
}