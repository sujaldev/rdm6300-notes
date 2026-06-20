
/*___________________________________________________________________
	Callback Btn - Open/Close Serial Port
_____________________________________________________________________*/
function connectButtonClicked(){
    if (UI_openSerialPort.text() === 'Connect'){
		serialPort.setPortName(UI_serialPortList.currentText());
		
        if (serialPort.open()){
			// Configure serial com
			serialPort.setBaudRate(baudrate);
            serialPort.setDataBits(8);
            serialPort.setParity("None");
            serialPort.setStopBits("1");
            serialPort.setFlowControl("None");
            serialPort.setDTR(true);
            serialPort.setRTS(true);

            GUIwhenSerialConnected();	// adjust GUI
			comParamReset();					// reset com parameters
			printToConsole("Connected to " + serialPort.portName(), 'ok');
			dataTimeout.start(); // wait for programmer signature
			
        } else {
			printToConsole("Could not open serial port.", 'error');
			disconnectPort();
        }
    }else{
		disconnectPort();
	}
}


/*___________________________________________________________________
	Serial COM - Disconnect
_____________________________________________________________________*/
function disconnectPort(){
	// Disconnect or error on connection
	serialPort.close();
	printToConsole(serialPort.portName() + " disconnected");
	GUIwhenSerialDisconnected();
	GUIwhenDeviceOffline();
	programmerState = progState_OFFLINE;
	targetDeviceState = 0;
	path = '';
	pathWflashFrom = '';
	
	receivedData = [];
	packetsSend = 0;
	packetsReceived = 0; // incremented by serialReceive
	packetNumber = 0;
	hexMemAddr = 0;
	hexIndex = 0;
	recordLengthAdjusted = false;
	hexFormat = '';
	programmerTask = 0;
	fileContent = '';
	memoryAddress = 0;
	packetsRequested = 0;
	blockSize = maxBlockSize;
}


/*___________________________________________________________________
	Serial COM - Reset parameters
_____________________________________________________________________*/
function comParamReset(){
	receivedData = [];
	packetsSend = 0;
	packetsReceived = 0;
	packetsRequested = 0;
	packetNumber = 0;
}