UI_MainWindow.hide();

/*___________________________________________________________________
	Globals
_____________________________________________________________________*/
const softwareName = 'C2 Programmer';
const softwareVersion = 'v1.0';
var firmwareVersion = '';

/* Enums */
// Programmer tasks
const task = {
	IDLE:											0,
	GET_DEVICE_ID:							1,
	PROG_INIT:									2,
	GET_REV_ID:								3,
	READ_FLASH:								4,
	CHECK_FLASH:							5,
	ERASE_DEVICE:							6,
	WRITE_FLASH:							7,
	WAIT_RDY_RES:							8,
	WRITE_FLASH_START: 				9,
	WRITE_FLASH_END:					10,
	CHECK_FLASH_HEX:					11,
	UART_BYPASS_ON:						12,
	UART_BYPASS_OFF:					13,
}

// Prog Interface Commands
const progCmd = {
	COM_READ_DEVICEID:			0,
	COM_READ_REVID:				1,
	COM_READ_FLASH:				2,
	COM_WRITE_FLASH:				3,
	COM_READ_EPROM:				4,
	COM_WRITE_EPROM:			5,
	COM_DEVICE_ERASE:			6,
	COM_WRITE_SFR:					7,
	COM_WRITE_SFR_DIRECT:	8,
	COM_READ_SFR:					9,
	COM_READ_SFR_DIRECT:		10,
	COM_RELEASE_DEVICE:		11,
	COM_INIT_DEVICE:				12,
	COM_READY_FOR_DATA:		13,
	COM_WRITE_FLASH_START:	14,
	COM_WRITE_FLASH_END:	15,
	COM_UART_BYPASS_ON:		16,
	COM_UART_BYPASS_OFF:		17,
}

// Programmer Error Codes
const error = {
	TASK_COMPLETE:								'0',
	ERR_CMD_NOT_REGOGNISED:			'1',
	ERR_DEVICE_COM_FAILED:				'2',
	ERR_ICORRECT_ARGUMENTS:			'3',
	ERR_FPDAT_NOT_SET:						'4',
	ERR_PI_NOT_INITIALIZED:					'5',
}

// Programmed device states
const targetDeviceStates = {
	OFFLINE:						0,
	ONLINE:						1,
	VERIFIED:					2,
	ERROR:						3,
	NOT_SUPPORTED:		4
}

// Intel hex record types
const ihexRecordType = {
	DATA:											0,
	EOF:												1,
	EXTENDED_SEG_ADDR:				2,
	EXTENDED_LINEAR_ADDR:		4,
	START_LINEAR_ADDR:				5
}

// Programmer States
var progState_OFFLINE = 		0;
var progState_ONLINE = 		1;
var progState_VERIFIED = 	2;
var progState_ERROR = 		3;
var progState_BUSY = 			4;
var progState_SERIAL = 		5;

/* Device-Specific Programming Information */
// Device ID, Family Name, FPDAT Address, Page Size
const supportedDevices = [
	{devID: '0x0A', name: 'F33x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x0B', name: 'F35x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x0C', name: 'F41x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x0D', name: 'F326/7', fpdat: 0xB4, pageSize: 512},
	{devID: '0x0F', name: 'F34x', fpdat: 0xAD, pageSize: 512},
	{devID: '0x1B', name: 'T606', fpdat: 0xB4, pageSize: 512},
	{devID: '0x1C', name: 'F50x/F51x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x11', name: 'F52x/F53x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x1E', name: 'F70x/F71x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x1F', name: 'F90x/F91x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x2A', name: 'F96x', fpdat: 0xB4, pageSize: 1024},
	{devID: '0x2B', name: 'F39x/F37x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x04', name: 'F30x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x08', name: 'F31x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x09', name: 'F32x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x10', name: 'T60x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x12', name: 'F36x', fpdat: 0xB4, pageSize: 1024},
	{devID: '0x13', name: 'T61x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x14', name: 'F336/7', fpdat: 0xB4, pageSize: 512},
	{devID: '0x16', name: 'F92x/F93x/EFM8SB2', fpdat: 0xB4, pageSize: 1024},
	{devID: '0x17', name: 'T63x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x18', name: 'T62x/T32x', fpdat: 0xAD, pageSize: 512},
	{devID: '0x19', name: 'T622/T623/T326/T327', fpdat: 0xAD, pageSize: 512},
	{devID: '0x20', name: 'F58x/F59x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x22', name: 'F54x/F55x/F56x/F57x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x23', name: 'F80x/F81x/F82x/F83x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x25', name: 'EFM8SB1/F99x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x28', name: 'EFM8UB2/F38x', fpdat: 0xAD, pageSize: 512},
	{devID: '0x30', name: 'EFM8BB1/F85x/F86x', fpdat: 0xB4, pageSize: 512},
	{devID: '0x32', name: 'EFM8UB1/EFM8BB2', fpdat: 0xB4, pageSize: 512},
	{devID: '0x34', name: 'EFM8LB1/EFM8BB3', fpdat: 0xB4, pageSize: 512},
]
	
var deviceFPDAT = 0;
var pageSize = 0;

/* Global Variables */
var path = 0; // path to file
var pathWflashFrom = '';
var fileContent = '';
var hexReceived = '';
var hexFile = '';
var fileFormat = '';
var hexFormat = '';
var hexMemAddr = 0;
var hexDataLengthNotMod = 16;
var hexDataLength = 16; // Intel hex data length field. Don't use 256 which is > than 0xFF.
var hexIndex = 0;
var hexArrayLength = 0;
var memoryAddress = 0x0000;
var memoryAddressStart = 0;
var memoryAddressEnd = 0;
var blockSize = 256;
var maxBlockSize = 256;	// max 256 bytes
var programmerSignature = "C2 Programmer v1.0";
var programmerTask = task.IDLE;
var programmerState = progState_OFFLINE;
var targetDeviceState = targetDeviceStates.OFFLINE;
var hexFileLoaded = false;
//var recordLengthAdjusted = false;

/* Serial COM */
var availablePorts = scriptThread.availableSerialPorts();
var serialPort = scriptThread.createSerialPort();
var baudrate = 115200; // 115200, 57600, 9600
var receivedData = [];
var packetsSend = 0;
var packetsReceived = 0;
var packetsRequested = 0;
var packetNumber = 0;
var stringData = '';

/* Timer for transmission timeout */
var dataTimeout = scriptThread.createTimer();
dataTimeout.isSingleShot(true);
dataTimeout.setInterval(2000);

/ * Settings File */
const SettingsIndex = {
	COM_PORT: 					0,
	WRITE_FROM_FILE:		1,
	READ_TO_FILE:				2,
	TOP_XPOS:						3,
	TOP_YPOS:						4,
	WIDTH:							5,
	HEIGHT:							6,
}

const SettingsFormat = [
	'Port=',
	'WriteFlashFromFile=',
	'ReadFlashToFile=',
	'Xpos=',
	'Ypos=',
	'MainWidth=',
	'MainHeight=',
];


/*___________________________________________________________________
	Includes
_____________________________________________________________________*/
scriptThread.loadScript("Scripts/Serial.js", true, true);
scriptThread.loadScript("Scripts/GUI.js", true, true);
scriptThread.loadScript("Scripts/Signals.js", true, true);

/*___________________________________________________________________
	GUI Initialization
_____________________________________________________________________*/
var GUI_Initialized = false;
scriptThread.loadUserInterfaceFile('UI/About.ui', true, false);
GUIconfig();
GUIwhenSerialDisconnected();
GUIwhenDeviceOffline();

// Main window position and size
var topx = loadUserSettings(SettingsIndex.TOP_XPOS);
var topy = loadUserSettings(SettingsIndex.TOP_YPOS);
var w = loadUserSettings(SettingsIndex.WIDTH);
var h = loadUserSettings(SettingsIndex.HEIGHT);
if(topx && topy && w && h){
	UI_MainWindow.setWindowPositionAndSize([topx, topy, w, h].toString());
}

UI_softName.setText(softwareName + ' ' + softwareVersion);
UI_MainWindow.show();

// Shortcuts
//UI_serialInputBox.createShortCut("Enter", serialSend); // created in UI file

/*-----------------------------------------------------------------------------
	User settings
------------------------------------------------------------------------------*/
function saveUserSettings(lineNr, data){
	const filename = 'Settings.ini';
	var fileExist = scriptFile.checkFileExists(filename, true);
	var settings = [];
	var writeResult = false;
	
	if(fileExist == false){
		writeResult = scriptFile.writeFile(filename, true, SettingsFormat.join('\r\n'), false);
		if(writeResult == false){
			printToConsole('Failed to create ' + filename, 'error');
			return;
		}
	}
	
	settings = scriptFile.readFile(filename, true);
	if(settings == ''){
		printToConsole('Failed to load ' + filename, 'error');
		return;
	}
	
	settings = settings.split('\r\n');
	
	for(var i = 0; i < Object.keys(SettingsIndex).length; i++){
		if(typeof settings[i] === 'undefined') continue;	
		if(i == lineNr){
			settings[i] = settings[i].substring(0, settings[i].search('=') + 1);
			settings[i] += data;
		}
	}
	
	writeResult = scriptFile.writeFile('Settings.ini', true, settings.join('\r\n'), true);
	if(writeResult == false){
		printToConsole('Failed to write ' + filename, 'error');
		return;
	}
}

function loadUserSettings(line){
	const filename = 'Settings.ini';
	var settings = '';
	
	settings = scriptFile.readFile(filename, true);
	if(settings == ''){
		return;
	}
	
	settings = settings.split('\r\n');
	if(typeof settings[line] === 'undefined') return '';
	return settings[line].split('=')[1];
}

function savePort(){
	saveUserSettings(SettingsIndex.COM_PORT, UI_serialPortList.currentText());
}

/*-----------------------------------------------------------------------------
	Load user settings
------------------------------------------------------------------------------*/
var selectedCOMport = loadUserSettings(SettingsIndex.COM_PORT);

for(var i = 0; i < UI_serialPortList.count(); i++){
	if(UI_serialPortList.itemText(i) === selectedCOMport){
		UI_serialPortList.setCurrentIndex(i);
	}
}

UI_serialPortList.blockSignals(false);

/*-----------------------------------------------------------------------------
	 After PI initialization the device is held in reset 
	 until a reset command is issued
------------------------------------------------------------------------------*/
function releaseDevice(){
	serialPort.write([progCmd.COM_RELEASE_DEVICE]);
	printToConsole('Exiting programming mode');
	printToConsole('___________________________________________________________________');
}

/*-----------------------------------------------------------------------------
	 Performs a mass erase of the flash memory 
	 and erases all pages in the device
------------------------------------------------------------------------------*/
function deviceErase(){
	if(scriptThread.showYesNoDialog("Question", "Erasing Device", "This will erase all flash pages and the bootloader if present")){
		printToConsole('Erasing device', 'warning');
		serialPort.write([progCmd.COM_DEVICE_ERASE]); // send command
		// A three-byte arming sequence must be written to the PI to enable this procedure
		serialPort.write([deviceFPDAT, 0xDE, 0xAD, 0xA5]);  // parameters
		serialPort.waitForBytesWritten(200);
		programmerTask = task.ERASE_DEVICE;
		dataTimeout.start();
	}else{
		printToConsole('Erasing device cancelled');
	}
}

/*-----------------------------------------------------------------------------
	Disable/enable programmer TX pin so the UART on the target device
	be used with the same serial adapter.
------------------------------------------------------------------------------*/
function uartBypassOn(){
	serialPort.write([progCmd.COM_UART_BYPASS_ON]);
	programmerState = progState_SERIAL;
	UI_serialConsole.clear();
	UI_modeSerial.setChecked(true);
}

function uartBypassOff(){
	programmerState = progState_VERIFIED;
	serialPort.write([progCmd.COM_UART_BYPASS_OFF]);
	UI_modeProgrammer.setChecked(true);
	stringData = '';
}

/*-----------------------------------------------------------------------------
	Verify flash memory from an Intel hex file
------------------------------------------------------------------------------*/
function verifyFlash(){
	var record_fields = parseIHexLine(hexIndex); // parse next record line
	var record_length = record_fields[0];
	var record_type = record_fields[1];
	hexDataLength = record_length;
	
	if(hexIndex != record_fields[2]){
		hexIndex = record_fields[2];
	}
	hexIndex++;
		
	// Check for EOF
	if(record_type == ihexRecordType.EOF){
		taskDone();
		return;
	}
	
	if(record_length > maxBlockSize){
		printToConsole('Data length is larger than ' + record_length + ' bytes', 'error');
		taskDone();
		return;
	}
	
	if(record_length == 0){
		taskDone();
		return;
	}
	
	var addr_high = ((memoryAddress >> 8) & 0xFF);
	var addr_low = memoryAddress & 0xFF;
	serialPort.write([progCmd.COM_READ_FLASH]); // send command
	serialPort.write([addr_high, addr_low, record_length]);  // parameters, 0 is 256 bytes
	dataTimeout.start();
}

/*-----------------------------------------------------------------------------
	Write flash memory from an Intel hex file
------------------------------------------------------------------------------*/
function writeFlash(){
	// Load file only if path not set. To load another file disconnect serial port to clear path.
	if(pathWflashFrom == 0 || pathWflashFrom == ''){
		var load_path = loadUserSettings(SettingsIndex.WRITE_FROM_FILE);
		fileSetPath(false, load_path);
		pathWflashFrom = path;
		
		if(pathWflashFrom == 0){
			printToConsole('Loading file cancelled');
			return;
		}
		saveUserSettings(SettingsIndex.WRITE_FROM_FILE, pathWflashFrom); // save file path in Settings file
	}
	
	// Open file only once
	if(programmerTask == task.IDLE){
		uartBypassOff();
		programmerTask = task.WRITE_FLASH_START;
		GUIwhenActiveTask();
		hexFileLoaded = true;

		fileContent = scriptFile.readFile(pathWflashFrom, false, 0, -1).split(':'); // load intel hex file and split file into lines/records
		
		var ihexRecords = fileContent.length;
		if(ihexRecords == 0){
			taskDone();
			return;
		}
		
		UI_progressBar.setMaximum(ihexRecords - 2);
		printToConsole('Writing flash memory from file: ' + pathWflashFrom);
	}
	
	if(programmerTask == task.WRITE_FLASH_START){
		var err = 0;
		// Find start and end memory address and convert them to page numbers
		var record_fields = parseIHexLine(0); // start address
		if(typeof record_fields === 'undefined') err = 1;
		var start_addr = memoryAddress;
		record_fields = parseIHexLine(fileContent.length - 2); // end address excluding EOF
		if(typeof record_fields === 'undefined') err = 1;
		var end_addr = memoryAddress;
		if(err) printToConsole('Bad Intel hex file format', 'error');
		var start_page = Math.trunc(start_addr / pageSize);
		var end_page = Math.trunc(end_addr / pageSize);
		
		// Bytes to be received while checking. When writing non-continuous memory
		// received bytes will be more than transmitted, because the mcu will also send
		// empty pages with 0xFF bytes
		memoryAddressEnd = end_addr;
		
		serialPort.write([progCmd.COM_WRITE_FLASH_START]);
		serialPort.write([start_page, end_page]);
		
	}else if(programmerTask == task.WAIT_RDY_RES){
		var record_fields = parseIHexLine(hexIndex); // parse next record line
		var record_length = record_fields[0];
		hexDataLength = record_length;
		var nr_of_bytes = record_length; // not modified by max length
		var record_type = record_fields[1];
		hexIndex = record_fields[2]; // account for skipped records
		
		// Check for EOF
		if(record_type == ihexRecordType.EOF){
			programmerTask = task.WRITE_FLASH_END;
			serialPort.write([progCmd.COM_WRITE_FLASH_END]);
			dataTimeout.start();
			return;
		}else{
			// When this line is EOF, this variable will not be written with
			// 0 value. Last record length is needed to calculate number of bytes needed
			// to be received during checking data.
			packetsRequested = nr_of_bytes; // used by send data bytes later
		}

		// Some checks
		if(record_length == 0){
			taskDone();
			return;
		}else if(record_length == maxBlockSize){
			record_length = 0; // 0 means 256 as a C2 argument
		}else if(record_length > maxBlockSize){
			printToConsole('Record length greater than ' + maxBlockSize + ' bytes', 'error');
			taskDone();
			return;
		}
		
		var addr_high = ((memoryAddress >> 8) & 0xFF);
		var addr_low = memoryAddress & 0xFF;
		serialPort.write([progCmd.COM_WRITE_FLASH]);
		serialPort.write([addr_high, addr_low, record_length]); // address high, address low, data length in bytes
		
	}else if(programmerTask == task.WRITE_FLASH){
		var data_bytes = [];
		var byte_pos = 0;
		packetsSend += packetsRequested; // total bytes written
		
		// Parse data bytes
		for(var j = 0; j < packetsRequested; j++){
			data_bytes[j] = Number('0x' + hexFormat.slice(byte_pos, byte_pos + 2));
			byte_pos += 2;
		}
		
		serialPort.write(data_bytes); // send data bytes
		UI_progressBar.setValue(hexIndex); // set progress bar
		hexIndex++; // keep track of how many lines have been transmitted
	}
		
	dataTimeout.start();
}

function parseIHexLine(lineNr){
	// Record-length field that represents the number of data bytes (dd) in the record
	var record_length = 0;
	var record_type = 0;
	
	// Parse and find next data record
	// For loop used to skip non-data record types
	for(var i = 0; i < fileContent.length; i++){
		if(typeof fileContent[lineNr] === 'undefined') return;
		record_length = Number('0x' + fileContent[lineNr].slice(0, 2)); 			// 2 bytes - pos: 0-2
		memoryAddress = Number('0x' + fileContent[lineNr].slice(2, 6)); 		// 4 bytes - pos: 2-6
		record_type = Number('0x' + fileContent[lineNr].slice(6, 8));				// 2 bytes - pos: 6-8
		// Store data bytes
		hexFormat = fileContent[lineNr].slice(8, - 4);
		lineNr++; 
		
		if(Number.isNaN(record_type) == true && Number.isNaN(record_length) == true){
			continue; // skip empty lines
		}else if(record_type == ihexRecordType.DATA && record_length == 0){
			continue; // skip empty lines
		}else if(record_type == ihexRecordType.EXTENDED_LINEAR_ADDR){
			continue; // skip EXTENDED_LINEAR_ADDR
		}
	
		break;
	}
	
	return [record_length, record_type, lineNr - 1];
}

/*-----------------------------------------------------------------------------
	Convert 1-byte integer number into hex
------------------------------------------------------------------------------*/
function byteToHex8(value){
	// Extract upper and lower nibbles from input value
	var upperNibble = (value & 0xF0) >> 4;
	var lowerNibble = value & 0x0F;

	// Convert nibble to its ASCII hex equivalent
	upperNibble += upperNibble > 9 ? 'A' - 10 : '0';
	lowerNibble += lowerNibble > 9 ? 'A' - 10 : '0';

	var hex = (upperNibble << 4) & 0xF0;
	hex |= lowerNibble & 0x0F;
	return hex;
}

/*___________________________________________________________________
	Task completed
_____________________________________________________________________*/
function taskDone(){
	dataTimeout.stop();
	
	if(programmerState == progState_OFFLINE){
		printToConsole("No compatible programmer has been found!", "error");
		GUIwhenDeviceOffline();
		
	}else if(programmerTask == task.GET_DEVICE_ID){
		targetDeviceState = targetDeviceStates.OFFLINE;
		GUIwhenDeviceOffline();
		printToConsole("Failed to read DEVICE ID!", "error");
		
	}else if(programmerTask == task.PROG_INIT){
		GUIwhenDeviceOffline();
		printToConsole('Failed to initiate programmer with device specific parameters', 'error');
		
	}else if(programmerTask == task.GET_REV_ID){
		GUIwhenDeviceOffline();
		printToConsole("Failed to read DEVICE VERSION ID!", "error");
		
	}else if(programmerTask == task.ERASE_DEVICE){
		printToConsole("Failed to erase device", "error");
		
	}else if(programmerTask == task.CHECK_FLASH || programmerTask == task.CHECK_FLASH_HEX){
		var verError = false;
		
		if(programmerTask == task.CHECK_FLASH_HEX){
			if(hexFile !== hexReceived){
				printToConsole('File length: ' + hexFile.length + ', Buffer length: ' + hexReceived.length);
				verError = true;
			}
		}else if(fileFormat === 'hex'){
			if(fileContent !== hexFormat){
				printToConsole('File length: ' + fileContent.length + ', Buffer length: ' + hexFormat.length);
				verError = true;
			}
		}else if(fileFormat === 'txt'){
			var receivedDatastring = conv.byteArrayToHexString(receivedData);
			var hexToUpperCase = receivedDatastring.toUpperCase();
			if(fileContent !== hexToUpperCase){
				printToConsole('File length: ' + fileContent.length + ' Buffer length: ' + hexToUpperCase.length);
				verError = true;
			}
			
		}else if(fileFormat === 'bin'){
			if(fileContent !== receivedData.toString()){
				printToConsole('File length: ' + fileContent.length + ' Buffer length: ' + receivedData.length);
				verError = true;
			}
		}
		
		if(verError){
			printToConsole("Data on saved file doesn't match data on the device", "error");
			printToConsole("Try saving flash data again");
		}else{
			printToConsole('Data on file matches data on device');
		}
		programmerTask = task.IDLE;
	
	}else if(programmerTask == task.WRITE_FLASH_START || programmerTask == task.WRITE_FLASH || programmerTask == task.WAIT_RDY_RES){
		printToConsole('Failed to write flash', 'error');
		programmerTask = task.IDLE;
		
	}else if(programmerTask == task.WRITE_FLASH_END){
		printToConsole(packetsReceived + ' bytes written');
		hexArrayLength = packetsReceived;
		path = pathWflashFrom; // needed for file verification. Read function will overwrite path.
		programmerTask = task.IDLE; // disable verification
		
		// Read the complete file so it can be verified
		//fileContent = scriptFile.readFile(path, false, 0, -1);
		
	}else if(programmerTask == task.READ_FLASH){
		printToConsole('Received ' + packetsReceived + ' bytes');
		
		if(packetsReceived < packetsRequested){
			if(packetsReceived > 0) packetsReceived--;
			printToConsole('Received less bytes than expected! Requested: ' + packetsRequested + ' received: ' + packetsReceived, 'error');
			printToConsole('Try changing top memory address to a lower value');
			programmerTask = task.IDLE;
			taskDone();
			return;
		}
		
		if(fileFormat === 'hex'){
			// Save data to file
			var result = scriptFile.writeFile(path, false, hexFormat, true);
			
		}else if(fileFormat === 'txt'){
			var receivedDatastring = conv.byteArrayToHexString(receivedData);
			var hexToUpperCase = receivedDatastring.toUpperCase();
			// Save data to file
			var result = scriptFile.writeFile(path, false, hexToUpperCase, true);
			
		}else if(fileFormat === 'bin'){
			var result = scriptFile.writeBinaryFile(path, false, receivedData, true);
		}
		
		if(result){
			printToConsole("Flash data saved to ."+ fileFormat + " file!");
			// Read the complete file so it can be verified
			if(fileFormat === 'bin'){
				fileContent = scriptFile.readBinaryFile(path, false, 0, -1).toString();
			}else{
				fileContent = scriptFile.readFile(path, false, 0, -1);
			}
		}else{
			printToConsole("File could not be written!", "error");
			programmerTask = task.IDLE; // skip file check
		}
		
	}

	receivedData = [];
	packetsReceived = 0; // incremented by serialReceive
	packetNumber = 0;
	hexMemAddr = 0;
	hexIndex = 0;
	hexFormat = '';
	
	if(programmerTask == task.READ_FLASH || programmerTask == task.WRITE_FLASH_END){
		memoryAddress = hexMemAddr = memoryAddressStart;
		printToConsole('Verifying data integrity');
		
		if(programmerTask == task.WRITE_FLASH_END){
			//packetsRequested += memoryAddressEnd;
			packetsRequested = packetsSend;
			programmerTask = task.CHECK_FLASH_HEX;
			//UI_progressBar.setMaximum(packetsRequested);
			verifyFlash();
		}else{
			programmerTask = task.CHECK_FLASH;
			readFlash();
		}
		
	}else{
		programmerTask = task.IDLE;
		fileContent = '';
		hexReceived = '';
		hexFile = '';
		memoryAddress = 0;
		packetsRequested = 0;
		packetsSend = 0;
		blockSize = maxBlockSize;
		memoryAddressEnd = Number(UI_memoryAddressEnd.text());
		releaseDevice();
		if(programmerState == progState_VERIFIED || programmerState == progState_SERIAL) GUIwhenIdleTask();
	}
}


/*___________________________________________________________________
	Serial COM - Send Data
_____________________________________________________________________*/
function serialSend(){
	if(programmerState != progState_SERIAL){
		uartBypassOn();
	}
	
	var time = scriptThread.getTimestamp("hh:mm:ss") + ': ';
	var timeString = '<span style="color: lightGrey;">' + time + '</span>';
	var text = '<span style="color: yellow;">' + UI_serialInputBox.text() + '</span><br>';
	UI_serialConsole.insertHtml(timeString + text);
	
	serialPort.writeString(UI_serialInputBox.text() + '\n');
}

/*___________________________________________________________________
	Serial COM - Callback - Data Available
_____________________________________________________________________*/
function serialDataReady(){
	if(programmerState == progState_OFFLINE || targetDeviceState != targetDeviceStates.VERIFIED){
		//stringData = serialPort.readLine();
		var array = serialPort.readAll();
		stringData += conv.byteArrayToString(array); // accumulate data
		if(stringData == '') return;
	}else{
		dataTimeout.stop();
		var array = serialPort.readAll();
		stringData += conv.byteArrayToString(array); // accumulate data
		// A response longer than 1 byte, must be terminated with the (\n) character.
		// That is because when using low latency settings, the received data
		// will arrive incomplete and must be accumulated until termination character is detected.
		// If string contains 'E' from ERR or 'O' from OK and doesn't contain
		// '\n' return and wait for remaining data.
		// WRITE_FLASH_END expects number of bytes written but is in the ASCII format
		// since only 1 byte can be sent over serial UART.
		if(programmerTask != task.CHECK_FLASH && programmerTask != task.READ_FLASH){
			if(stringData.search('E') != -1 || stringData.search('O') != -1 || programmerTask == task.WRITE_FLASH_END){
				if(stringData.search('\n') == -1) return;
			}
		}
	}
	
	if(stringData == '\n') return;
	
	// Serial mode - print data from target device
	// New line character is needed otherwise the data won't be received
	// all at the same time
	if(programmerState == progState_SERIAL){
		var terminator_pos = 0;
		var text = '';
			
		while(terminator_pos != -1){
			terminator_pos = stringData.search(/\n|\r/);
			if(terminator_pos == -1) return;
			text = stringData.slice(0, terminator_pos);
			stringData = stringData.slice(terminator_pos + 1);
			
			var time = scriptThread.getTimestamp("hh:mm:ss") + ': ';
			if(time == '') return;
			var timeString = '<span style="color: lightGrey;">' + time + '</span>';
			UI_serialConsole.insertHtml(timeString + '<span style="color: white;">' + text + '</span><br>');
		}
		
		return;
	}
	
	// Initialize programmer
	if(programmerState == progState_OFFLINE){
		if(stringData.search(programmerSignature) != -1){
			programmerState = progState_VERIFIED;
			firmwareVersion = stringData.slice(stringData.search('v'));
			UI_firmwareVersion.setText(UI_firmwareVersion.text() + ' ' + firmwareVersion);
			printToConsole("Programming device online!");
			readDeviceInfo(progCmd.COM_READ_DEVICEID);
			programmerTask = task.GET_DEVICE_ID;
			stringData = '';
			dataTimeout.start();
		}else{
			// error handling is done there in case 
			// the error is caused by not receiving any data
			//taskDone();
			dataTimeout.start();
		}
		return;
	}
	
	// Error handling
	var errPos = stringData.search("ERR") ;
	if(errPos != -1){
		var errno = stringData.slice(errPos + 3, 4); // extract error code

		if(errno == error.ERR_CMD_NOT_REGOGNISED){
			printToConsole("Error: ERR_CMD_NOT_REGOGNISED", "error");
			
		}else if(errno == error.ERR_DEVICE_COM_FAILED){
			printToConsole("Error: ERR_DEVICE_COM_FAILED", "error");
			if(programmerTask == task.READ_FLASH || programmerTask == task.WRITE_FLASH){
				printToConsole("Check if memory address is not out of range.", "error");
			}
			
		}else if(errno == error.ERR_ICORRECT_ARGUMENTS){
			printToConsole("Error: ERR_ICORRECT_ARGUMENTS", "error");
			
		}else if(errno == error.ERR_FPDAT_NOT_SET){
			printToConsole("Error: ERR_FPDAT_NOT_SET", "error");
			
		}else if(errno == error.ERR_PI_NOT_INITIALIZED){
			printToConsole("Error: ERR_PI_NOT_INITIALIZED", "error");
			
		}else{
			printToConsole('Unknown error', 'error');
		}
		
		if(programmerTask == task.WRITE_FLASH_END) programmerTask = task.WRITE_FLASH;
		taskDone();
		return;
	}

	
	// Tasks
	if(programmerTask == task.GET_DEVICE_ID){			// GET_DEVICE_ID
		stringData = stringData.replace(/\n/g, '');
		
		// Test if string contains a number
		if(/\d/.test(stringData) == false){
			taskDone();
			return;
		}
		
		var devID = "0x" + stringData;
		UI_textDeviceID.setText(devID);
		printToConsole("Detected device with ID: " + devID);
		
		// Check if device is supported
		for(var i = 0; i < supportedDevices.length; i++){
			if(supportedDevices[i].devID == devID){
				printToConsole('Part of family: ' + supportedDevices[i].name);
				deviceFPDAT = supportedDevices[i].fpdat;
				pageSize = supportedDevices[i].pageSize;
				targetDeviceState = targetDeviceStates.ONLINE;
			}
		}
		
		if(targetDeviceState != targetDeviceStates.ONLINE){
			printToConsole('Device not supported yet', 'warning');
			programmerTask = task.IDLE;
			return;
		}
		
		programmerTask = task.PROG_INIT;
		serialPort.write([progCmd.COM_INIT_DEVICE]); // send command
		var pSizeH = (pageSize >> 8) & 0xFF;
		var pSizeL = pageSize & 0xFF;
		serialPort.write([deviceFPDAT, pSizeH, pSizeL]);
		dataTimeout.start();
		
	}else if(programmerTask == task.PROG_INIT){		// PROG_INIT
		// Programmer must send ok response
		if(stringData.search('OK') == -1){
			taskDone();
			return;
		}
		
		readDeviceInfo(progCmd.COM_READ_REVID);
		programmerTask = task.GET_REV_ID;
		dataTimeout.start();
		
	}else if(programmerTask == task.GET_REV_ID){		// GET_REV_ID
		if(/\d/.test(stringData) == false){
			printToConsole('Could not read device Revision ID', 'error');
			taskDone();
			return;
		}

		UI_textRevID.setText("0x" + stringData);
		printToConsole("Device ready to accept instructions!");
		programmerTask = task.IDLE;
		targetDeviceState = targetDeviceStates.VERIFIED;
		GUIwhenDeviceOnline();
		dataTimeout.stop();
		
	}else if(programmerTask == task.ERASE_DEVICE){		// ERASE_DEVICE
		// Programmer must send ok response
		if(stringData.search('OK') == -1){
			taskDone();
			return;
		}
		
		printToConsole('Device successfully erased', 'warning');
		programmerTask = task.IDLE;
	
	}else if(programmerTask == task.WRITE_FLASH_START){		// WRITE_FLASH_START
		// Programmer must send ok response
		if(stringData.search('OK') == -1 ){
			taskDone();
			return;
		}
		programmerTask = task.WAIT_RDY_RES;
		writeFlash();
		
	}else if(programmerTask == task.WAIT_RDY_RES){		// WAIT_RDY_RES
		// Programmer must send READY_FOR_DATA response
		if(array.toString().search(progCmd.COM_READY_FOR_DATA.toString()) == -1){
			taskDone();
			return;
		}
		programmerTask = task.WRITE_FLASH;
		writeFlash();
	
	}else if(programmerTask == task.WRITE_FLASH){		// WRITE_FLASH
		// Programmer must send READY_FOR_DATA response
		if(array.toString().search(progCmd.COM_READY_FOR_DATA.toString()) == -1){
			taskDone();
			return;
		}
		programmerTask = task.WAIT_RDY_RES;
		writeFlash();
		
	}else if(programmerTask == task.WRITE_FLASH_END){		// WRITE_FLASH_END
		if(Number(stringData) != packetsSend){
			printToConsole('Writing to flash memory failed. ' + Number(stringData) + ' bytes written out of ' + packetsSend, 'error'); 
		}else{
			packetsReceived = Number(stringData);
		}
		taskDone();
		
	}else if(programmerTask == task.CHECK_FLASH_HEX){		// CHECK_FLASH_HEX
		for (var i = 0; i < array.length; i++){
			receivedData.push(array[i]); // save received bytes
			packetsReceived++; // total bytes
			packetNumber++;
			//UI_progressBar.setValue(packetsReceived); // set progress bar
			
			if(packetNumber >= hexDataLength){
				// Save each line read from hex file that was written to device
				hexFile += hexFormat;
				
				// Save each received hex 'line' from device
				var receivedDatastring = conv.byteArrayToHexString(receivedData);
				hexReceived += receivedDatastring.toUpperCase().replace(/ /g, '');
				packetNumber = 0;
				receivedData = [];
				verifyFlash();
			}
		}
		
		// Something went wrong. verifyFlash() should have prevented this.
		if(packetsReceived >= packetsRequested){
			taskDone();
			return;
		}
		
	}else if(programmerTask == task.READ_FLASH || programmerTask == task.CHECK_FLASH){
		for (var i = 0; i < array.length; i++){
			receivedData.push(array[i]); // save received bytes
			packetsReceived++; // total bytes
			packetNumber++;
			UI_progressBar.setValue(packetsReceived); // set progress bar
		}
		hexArrayLength = packetsReceived; // used by createIntelHex()
		
		// Increment memory address until all bytes have been read
		if(packetsReceived < packetsRequested){
			if(packetNumber >= blockSize){
				if(fileFormat === 'hex'){
					if(memoryAddress == 0) createIntelHex(ihexRecordType.EXTENDED_LINEAR_ADDR, hexDataLength);
					createIntelHex(ihexRecordType.DATA, blockSize);
				}
				memoryAddress += blockSize; // set new memory address
				packetNumber = 0;
				readFlash();
			}
			
		}else{
			if(fileFormat === 'hex'){
				if(memoryAddress == 0) createIntelHex(ihexRecordType.EXTENDED_LINEAR_ADDR, hexDataLength);
				packetsReceived = packetsRequested;
				createIntelHex(ihexRecordType.DATA, packetsReceived - hexIndex);
				createIntelHex(ihexRecordType.EOF, hexDataLength); // end of file record
			}
			taskDone();
		}
	}
	
	if(programmerState != progState_SERIAL){
		stringData = '';
	}
}

/*___________________________________________________________________
	Device - Read ID and revID
_____________________________________________________________________*/
function readDeviceInfo(id){
	serialPort.write([id]);
	var data_sent = serialPort.waitForBytesWritten(500);

	if(data_sent == false){
		printToConsole("Failed to contact programmer.", "error");
		return;
	}
	
	dataTimeout.start();
}

/*___________________________________________________________________
	Device - Read Flash
_____________________________________________________________________*/
function readFlash(){
	var block_size_argv = blockSize;
	if(programmerTask != task.CHECK_FLASH){
		packetsRequested = memoryAddressEnd - memoryAddressStart;
	}
	
	if(block_size_argv == maxBlockSize)	block_size_argv = 0; // 0 means 256 bytes as a C2 argument
	if(packetsRequested < maxBlockSize){
		block_size_argv = blockSize = packetsRequested;
	}
	
	if(programmerTask == task.IDLE){
		var dir = loadUserSettings(SettingsIndex.READ_TO_FILE);
		fileSetPath(true, dir);
		
		if(path == 0){
			printToConsole('File save cancelled');
			return;
		}
		
		printToConsole('Saving file: ' + path);
		saveUserSettings(SettingsIndex.READ_TO_FILE, path); // save file path in Settings file
		
		hexIndex = 0;
		hexDataLength = hexDataLengthNotMod;
		hexFileLoaded = false; // flag for flash writing function
		programmerTask = task.READ_FLASH;
		memoryAddress = hexMemAddr = memoryAddressStart;
		GUIwhenActiveTask();
		printToConsole('Reading memory address in range: 0x' + decimalToHex(memoryAddressStart, 4) + '-0x' + decimalToHex(memoryAddressEnd, 4));
	}
	
	UI_progressBar.setMaximum(packetsRequested);
	
	var addr_high = ((memoryAddress >> 8) & 0xFF);
	var addr_low = memoryAddress & 0xFF;
	serialPort.write([progCmd.COM_READ_FLASH]); // send command
	serialPort.write([addr_high, addr_low, block_size_argv]);  // parameters, 0 is 256 bytes
	dataTimeout.start();
}

/*___________________________________________________________________
	User Input - File - Set Path
_____________________________________________________________________*/
function fileSetPath(saveDialog, dir){
	if(saveDialog){
		path = scriptThread.showFileDialog(saveDialog, "Save flash to file", dir, "Files (*.txt *.hex *.bin)");
	}else{
		path = scriptThread.showFileDialog(saveDialog, "Write flash from file", dir, "Files (*.hex)");
	}

	fileFormat = path.split('.');
	fileFormat = fileFormat[fileFormat.length - 1];
}

/*___________________________________________________________________
	User Input - Set Max Flash Address
_____________________________________________________________________*/
function setTopMemoryAddress(){
	memoryAddressEnd = Number(UI_topFlashAddr.currentText());
	UI_memoryAddressEnd.setText(UI_topFlashAddr.currentText());
	
	if(programmerState == progState_ONLINE){
		printToConsole('End flash memory address set to: ' + memoryAddressEnd + ' (' + UI_topFlashAddr.currentText() + ')');
	}
}

/*___________________________________________________________________
	User Input - Set Memory Address Range
_____________________________________________________________________*/
function setMemoryAddressRange(){
	memoryAddressStart = Number(UI_memoryAddressStart.text());
	memoryAddressEnd = Number(UI_memoryAddressEnd.text());
}

/*___________________________________________________________________
	Construct Intel hex format
_____________________________________________________________________*/
function createIntelHex(recordType, recordLength){
	var lines = recordLength / hexDataLength;
	var hexLine = '';
	var data = [];
	var ignoreErasedRecords = false;
	var length = hexDataLength;
	if(recordLength < hexDataLength) length = recordLength;
	if(lines < 1) lines = 1;
		
	if(recordType == ihexRecordType.EXTENDED_LINEAR_ADDR){
		hexFormat += ':020000040000FA';
		hexFormat += '\r\n';
		return;
	}else if(recordType == ihexRecordType.EOF){
		hexFormat += ':00000001FF'; // end of file record
		hexFormat += '\r\n';
		return;
	}
		
	for(var i = 0; i < lines; i++){
		hexLine = ':';																// start character
		hexLine += decimalToHex(length, 2);						// record length
		hexLine += decimalToHex(hexMemAddr, 4);			// 16-bits address in hex
		hexLine += decimalToHex(recordType, 2);				// record type (00 - data record)
		
		ignoreErasedRecords = true;
		for(var b = 0; b < length; b++){
			if(hexIndex < hexArrayLength){
				data[b] = receivedData[hexIndex++];
				hexMemAddr++;
				hexLine += decimalToHex(data[b], 2);	// data field
			}else{
				// Update data length field with new value
				hexLine = hexLine.replace(hexLine.substring(1,3), decimalToHex(b, 2));
				break;
			}
			
			if(data[b] != 0xFF){
				ignoreErasedRecords = false;
			}
		}
		
		// Ignore erased pages (0xFF) only when reading whole blocks
		if(ignoreErasedRecords && recordLength >= hexDataLength) continue;
		
		hexLine += intelHexChecksum(hexLine);				// checksum hex byte
		hexLine += '\r\n';														// line termination
		hexFormat += hexLine;
	}
}

/*___________________________________________________________________
	Decimal to formatted hex
_____________________________________________________________________*/
function decimalToHex(d, padding){
    var hex = (Number(d) >>> 0).toString(16); // >>> 0 makes an unsigned integer
    padding = typeof (padding) === "undefined" || padding === null ? padding = 2 : padding;

    while (hex.length < padding) {
        hex = "0" + hex;
    }

    return hex.toUpperCase();
	//return "0x" + hex;
}

/*___________________________________________________________________
	Returns a checksum value in hex format for an Intel Hex line
_____________________________________________________________________*/
function intelHexChecksum(hexString){
	var cs = 0;
	var hex = '0x00';
	for(var i = 1; i < hexString.length; i++){
		hex = hexString[i++];
		hex += hexString[i];
		cs += Number('0x' + hex);
	}
	
	return decimalToHex((0x01 + (~cs) & 0xFF), 2);
}

/*___________________________________________________________________
	Print to custom console
_____________________________________________________________________*/
function printToConsole(data, infoType){
	var color = 'lightgreen';
	
	if(String(infoType).search('warning') != -1){
		color = "yellow";
	}else if(String(infoType).search('error') != -1){
		color = "orangered";
	}else if(String(infoType).search('sender') != -1){
		color = "white";
	}
	
	var time = scriptThread.getTimestamp("hh:mm:ss") + ': ';
	var timeString = '<span style="color: lightGrey;">' + time + '</span>';
	UI_serialConsole.append(timeString + '<span style="color:' + color + '";>' + data + '</span>');
}


/*___________________________________________________________________
	Quit Application
_____________________________________________________________________*/
function exitApp(){
	dataTimeout.stop();
	disconnectPort();
	var wgeom = UI_MainWindow.windowPositionAndSize().split(',');
	saveUserSettings(SettingsIndex.TOP_XPOS, Math.trunc(wgeom[0]));
	saveUserSettings(SettingsIndex.TOP_YPOS, Math.trunc(wgeom[1]));
	saveUserSettings(SettingsIndex.WIDTH, Math.trunc(wgeom[2]));
	saveUserSettings(SettingsIndex.HEIGHT, Math.trunc(wgeom[3]));
	scriptThread.stopScript();
}

UI_MainWindow.finishedSignal.connect(exitApp);
//UI_MainWindow.setWindowTitle("main window example");
