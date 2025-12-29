import * as Battery from "expo-battery";
import * as Brightness from "expo-brightness";

const getBatteryLevel = async (): Promise<string> => {
  try {
    console.log("🔧 TOOL CALLED: getBatteryLevel - Starting...");
    console.log("🔧 Checking battery permissions and availability...");
    
    const batteryLevel = await Battery.getBatteryLevelAsync();
    console.log("🔧 Battery level raw value:", batteryLevel);
    console.log("🔧 Battery level type:", typeof batteryLevel);
    
    if (batteryLevel === null || batteryLevel === undefined) {
      console.log("🔧 Battery level is null/undefined");
      return "Error: Battery level is not available. Please check device permissions.";
    }
    
    if (batteryLevel === -1) {
      console.log("🔧 Device does not support battery level");
      return "Error: Device does not support retrieving the battery level.";
    }
    
    if (typeof batteryLevel !== 'number' || isNaN(batteryLevel)) {
      console.log("🔧 Invalid battery level type or NaN:", batteryLevel);
      return "Error: Invalid battery level value received from device.";
    }
    
    if (batteryLevel < 0 || batteryLevel > 1) {
      console.log("🔧 Battery level out of range:", batteryLevel);
      return "Error: Battery level value is out of expected range (0-1).";
    }
    
    const percentage = Math.round(batteryLevel * 100);
    const result = `Your device battery level is ${percentage}%`;
    console.log("🔧 getBatteryLevel returning:", result);
    console.log("🔧 Return type:", typeof result);
    
    // Double-check we're returning a string
    if (typeof result !== 'string') {
      console.error("❌ Result is not a string! Converting...");
      return String(result);
    }
    
    return result;
  } catch (error) {
    console.error("❌ Error getting battery level:", error);
    const errorMsg = error instanceof Error ? error.message : String(error);
    const errorResult = `Error: Unable to retrieve battery level. ${errorMsg}`;
    console.log("🔧 Returning error result:", errorResult);
    return errorResult;
  }
};

const changeBrightness = async (parameters: any) => {
  try {
    console.log("🔧 changeBrightness received parameters:", parameters, "Type:", typeof parameters);
    let brightnessValue: number;
    
    // Handle undefined or null
    if (parameters === undefined || parameters === null) {
      return "Error: Brightness value is required. Use 'maximum', 'medium', 'minimum', or a number between 0 and 1.";
    }
    
    // Handle different input formats
    if (typeof parameters === 'object' && parameters !== null) {
      const { brightness, level, value } = parameters as { 
        brightness?: number | string; 
        level?: number | string;
        value?: number | string;
      };
      const input = brightness || level || value;
      
      if (input === undefined || input === null) {
        return "Error: Brightness value is required. Use 'maximum', 'medium', 'minimum', or a number between 0 and 1.";
      }
      
      if (typeof input === 'string') {
        const lowerInput = input.toLowerCase().trim();
        if (lowerInput === 'maximum' || lowerInput === 'max' || lowerInput === 'high' || lowerInput === 'bright' || lowerInput === 'full') {
          brightnessValue = 1.0;
        } else if (lowerInput === 'medium' || lowerInput === 'mid' || lowerInput === 'normal' || lowerInput === 'half') {
          brightnessValue = 0.5;
        } else if (lowerInput === 'minimum' || lowerInput === 'min' || lowerInput === 'low' || lowerInput === 'dark' || lowerInput === 'dim') {
          brightnessValue = 0.0;
        } else {
          // Try to parse as percentage
          const percentage = parseFloat(lowerInput.replace('%', '').replace('percent', ''));
          if (!isNaN(percentage)) {
            brightnessValue = Math.max(0, Math.min(1, percentage / 100));
          } else {
            return "Error: Invalid brightness value. Use 'maximum', 'medium', 'minimum', or a number between 0 and 1.";
          }
        }
      } else if (typeof input === 'number') {
        brightnessValue = Math.max(0, Math.min(1, input));
      } else {
        return "Error: Brightness value must be a string or number. Use 'maximum', 'medium', 'minimum', or a number between 0 and 1.";
      }
    } else if (typeof parameters === 'number') {
      brightnessValue = Math.max(0, Math.min(1, parameters));
    } else if (typeof parameters === 'string') {
      const lowerInput = parameters.toLowerCase().trim();
      if (lowerInput === 'maximum' || lowerInput === 'max' || lowerInput === 'high' || lowerInput === 'bright' || lowerInput === 'full') {
        brightnessValue = 1.0;
      } else if (lowerInput === 'medium' || lowerInput === 'mid' || lowerInput === 'normal' || lowerInput === 'half') {
        brightnessValue = 0.5;
      } else if (lowerInput === 'minimum' || lowerInput === 'min' || lowerInput === 'low' || lowerInput === 'dark' || lowerInput === 'dim') {
        brightnessValue = 0.0;
      } else {
        const percentage = parseFloat(lowerInput.replace('%', '').replace('percent', ''));
        if (!isNaN(percentage)) {
          brightnessValue = Math.max(0, Math.min(1, percentage / 100));
        } else {
          return "Error: Invalid brightness value. Use 'maximum', 'medium', 'minimum', or a number between 0 and 1.";
        }
      }
    } else {
      return "Error: Invalid brightness parameter type. Use 'maximum', 'medium', 'minimum', or a number between 0 and 1.";
    }

    console.log("🔧 TOOL CALLED: changeBrightness with value:", brightnessValue);
    await Brightness.setSystemBrightnessAsync(brightnessValue);
    
    const percentage = Math.round(brightnessValue * 100);
    let result: string;
    if (brightnessValue === 1.0) {
      result = "Brightness set to maximum (100%)";
    } else if (brightnessValue === 0.5) {
      result = "Brightness set to medium (50%)";
    } else if (brightnessValue === 0.0) {
      result = "Brightness set to minimum (0%)";
    } else {
      result = `Brightness set to ${percentage}%`;
    }
    console.log("🔧 changeBrightness returning:", result);
    return result;
  } catch (error) {
    console.error("Error changing brightness:", error);
    return "Error: Unable to change brightness. Please check device permissions.";
  }
};

const flashScreen = async () => {
  try {
    console.log("🔧 TOOL CALLED: flashScreen");
    await Brightness.setSystemBrightnessAsync(1);
    setTimeout(async () => {
      await Brightness.setSystemBrightnessAsync(0);
    }, 200);
    const result = "Successfully flashed the screen.";
    console.log("🔧 flashScreen returning:", result);
    return result;
  } catch (error) {
    console.error("❌ Error flashing screen:", error);
    return "Error: Unable to flash the screen.";
  }
};

export { changeBrightness, flashScreen, getBatteryLevel };
