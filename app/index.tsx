import type {
  ConversationStatus
} from "@elevenlabs/react-native";
import { ElevenLabsProvider, useConversation } from "@elevenlabs/react-native";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { changeBrightness, flashScreen, getBatteryLevel } from "../utils/tools";

interface Message {
  id: string;
  text: string;
  role: "user" | "assistant";
  timestamp: Date;
}

const ConversationScreen = () => {
  // Register tools - ensure they're simple async functions
  const toolGetBatteryLevel = async (params?: any) => {
    console.log("🔧🔧🔧 TOOL CALLED: getBatteryLevel");
    console.log("🔧 Params:", params);
    console.log("🔧 Params type:", typeof params);
    try {
      const result = await getBatteryLevel();
      console.log("🔧 getBatteryLevel result:", result);
      const stringResult = String(result || "No result");
      console.log("🔧 Returning:", stringResult);
      return stringResult;
    } catch (error) {
      console.error("🔧 Tool error:", error);
      return `Error: ${error}`;
    }
  };

  const toolChangeBrightness = async (params?: any) => {
    console.log("🔧🔧🔧 TOOL CALLED: changeBrightness");
    console.log("🔧 Params:", params);
    console.log("🔧 Params type:", typeof params);
    try {
      const result = await changeBrightness(params);
      console.log("🔧 changeBrightness result:", result);
      const stringResult = String(result || "No result");
      console.log("🔧 Returning:", stringResult);
      return stringResult;
    } catch (error) {
      console.error("🔧 Tool error:", error);
      return `Error: ${error}`;
    }
  };

  const toolFlashScreen = async (params?: any) => {
    console.log("🔧🔧🔧 TOOL CALLED: flashScreen");
    console.log("🔧 Params:", params);
    console.log("🔧 Params type:", typeof params);
    try {
      const result = await flashScreen();
      console.log("🔧 flashScreen result:", result);
      const stringResult = String(result || "No result");
      console.log("🔧 Returning:", stringResult);
      return stringResult;
    } catch (error) {
      console.error("🔧 Tool error:", error);
      return `Error: ${error}`;
    }
  };

  const conversation = useConversation({
    clientTools: {
      getBatteryLevel: toolGetBatteryLevel,
      changeBrightness: toolChangeBrightness,
      flashScreen: toolFlashScreen,
    },
    onConnect: ({ conversationId }: { conversationId: string }) => {
      console.log("✅ Connected to conversation", conversationId);
      console.log("🔧 Available client tools: getBatteryLevel, changeBrightness, flashScreen");
      console.log("🔧 Tool functions:", {
        getBatteryLevel: typeof toolGetBatteryLevel,
        changeBrightness: typeof toolChangeBrightness,
        flashScreen: typeof toolFlashScreen,
      });
      console.log("🔧 Tool function names:", Object.keys({ getBatteryLevel: toolGetBatteryLevel, changeBrightness: toolChangeBrightness, flashScreen: toolFlashScreen }));
    },
    onDisconnect: (details: any) => {
      console.log("❌ Disconnected from conversation", details);
    },
    onError: (message: string, context?: Record<string, unknown>) => {
      // Check if this is a WebSocket error (usually harmless)
      const isWebSocketError = 
        (message && (message.includes("WebSocket") || message.includes("websocket") || message.includes("Uncaught") || message.includes("Event"))) ||
        (context && JSON.stringify(context).includes("WebSocket"));
      
      if (isWebSocketError) {
        console.warn("⚠️ WebSocket error (usually harmless):", message);
        return; // Don't log as error or show to user
      }
      
      console.error("❌ Conversation error:", message, context);
      if (context) {
        console.error("❌ Error context:", JSON.stringify(context, null, 2));
      }
    },
    onUnhandledClientToolCall: (props: any) => {
      console.log("🔧🔧🔧 UNHANDLED CLIENT TOOL CALL:", props);
      console.log("🔧 Tool name:", props.tool_name);
      console.log("🔧 Tool parameters:", props.parameters);
      console.log("🔧 Full props:", JSON.stringify(props, null, 2));
    },
    onAgentToolRequest: (props: any) => {
      console.log("🔧🔧🔧 AGENT TOOL REQUEST:", props);
      console.log("🔧 Full request:", JSON.stringify(props, null, 2));
    },
    onDebug: (props: any) => {
      if (props.type === "invalid_event") {
        console.log("🔧 DEBUG - Invalid event:", props.message);
        if (JSON.stringify(props.message).includes('tool') || JSON.stringify(props.message).includes('client_tool')) {
          console.log("🔧🔧🔧 TOOL-RELATED INVALID EVENT:", JSON.stringify(props.message, null, 2));
        }
      }
    },
    onMessage: (props: any) => {
      // Log ALL messages to catch tool calls
      const fullPropsStr = JSON.stringify(props);
      if (fullPropsStr.includes('tool') || fullPropsStr.includes('client_tool') || fullPropsStr.includes('Tool')) {
        console.log("🔧🔧🔧 TOOL-RELATED MESSAGE FOUND:");
        console.log("🔧 Full props:", JSON.stringify(props, null, 2));
      }
      
      console.log(`💬 Message:`, props);
      
      // Check for tool-related events in the message
      if (props.message && typeof props.message === 'object') {
        const msgStr = JSON.stringify(props.message);
        if (msgStr.includes('tool') || msgStr.includes('client_tool') || msgStr.includes('Tool')) {
          console.log("🔧🔧🔧 TOOL-RELATED MESSAGE DETECTED:");
          console.log("🔧 Full message object:", JSON.stringify(props.message, null, 2));
        }
        if (props.message.type === 'tool_call' || props.message.tool_call || props.message.client_tool_call || props.message.type === 'client_tool_call') {
          console.log("🔧🔧🔧 TOOL CALL DETECTED IN MESSAGE:", props.message);
        }
        if (props.message.type === 'tool_result' || props.message.tool_result || props.message.type === 'client_tool_result') {
          console.log("🔧🔧🔧 TOOL RESULT DETECTED:", props.message);
        }
      }
      
      // Also check the entire props object for tool-related data
      const propsStr = JSON.stringify(props);
      if (propsStr.includes('client_tool_call') || propsStr.includes('tool_call') || propsStr.includes('Tool')) {
        console.log("🔧🔧🔧 TOOL EVENT FOUND IN PROPS:");
        console.log("🔧 Full props:", JSON.stringify(props, null, 2));
      }
      
      const messageText = typeof props.message === 'string' 
        ? props.message 
        : props.message?.text || props.message?.content || JSON.stringify(props.message);
      
      if (props.role === "user" || props.source === "user") {
        addMessage(messageText, "user");
      } else if (props.role === "agent" || props.source === "ai") {
        addMessage(messageText, "assistant");
      }
    },
    onModeChange: ({ mode }: { mode: "speaking" | "listening" }) => {
      console.log(`🔊 Mode: ${mode}`);
    },
    onStatusChange: ({ status }: { status: ConversationStatus }) => {
      console.log(`📡 Status: ${status}`);
    },
    onCanSendFeedbackChange: ({
      canSendFeedback,
    }: {
      canSendFeedback: boolean;
    }) => {
      console.log(`🔊 Can send feedback: ${canSendFeedback}`);
    },
  });

  const [isStarting, setIsStarting] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingDot, setTypingDot] = useState(0);
  const [showTestButtons, setShowTestButtons] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const addMessage = (text: string, role: "user" | "assistant") => {
    const newMessage: Message = {
      id: Date.now().toString() + Math.random().toString(),
      text: text.trim(),
      role,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const isListening = conversation.status === "connected" && !conversation.isSpeaking;
  const isSpeaking = conversation.status === "connected" && conversation.isSpeaking;

  useEffect(() => {
    if (messages.length > 0) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Catch unhandled promise rejections (like WebSocket errors)
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason;
      if (error && typeof error === 'object' && error.target) {
        // This is likely a WebSocket error
        const ws = error.target as any;
        if (ws && (ws.readyState === 3 || ws.CLOSED === 3)) {
          console.warn("⚠️ WebSocket closed error caught (this is usually harmless)");
          event.preventDefault(); // Prevent uncaught error
          return;
        }
      }
      // Log other unhandled rejections
      console.error("❌ Unhandled promise rejection:", error);
    };

    // @ts-ignore - window might not have addEventListener in React Native
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('unhandledrejection', handleUnhandledRejection);
      return () => {
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      };
    }
  }, []);

  useEffect(() => {
    if (isSpeaking) {
      const interval = setInterval(() => {
        setTypingDot(prev => (prev + 1) % 3);
      }, 400);
      return () => clearInterval(interval);
    }
  }, [isSpeaking]);

  const handleSubmitText = () => {
    if (textInput.trim()) {
      conversation.sendUserMessage(textInput.trim());
      addMessage(textInput.trim(), "user");
      setTextInput("");
      Keyboard.dismiss();
    }
  };

  const startConversation = async () => {
    if (isStarting) return;
    setIsStarting(true);
    try {
      await conversation.startSession({
        agentId: process.env.EXPO_PUBLIC_AGENT_ID,
        dynamicVariables: {
          platform: Platform.OS,
        }
      });
      setMessages([]);
    } catch (error) {
      console.error("Failed to start conversation:", error);
    } finally {
      setIsStarting(false);
    }
  };

  const endConversation = async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error("Failed to end conversation:", error);
    }
  };

  const canStart = conversation.status === "disconnected" && !isStarting;
  const canEnd = conversation.status === "connected";

  // Test tools manually - these work independently of the agent
  const testBatteryLevel = async () => {
    console.log("🧪 MANUAL TEST: getBatteryLevel");
    try {
      const result = await getBatteryLevel();
      console.log("🧪 Manual test result:", result);
      addMessage(`🧪 Test: ${result}`, "assistant");
      return result;
    } catch (error) {
      console.error("🧪 Manual test error:", error);
      addMessage(`🧪 Test Error: ${error}`, "assistant");
    }
  };

  const testFlashScreen = async () => {
    console.log("🧪 MANUAL TEST: flashScreen");
    try {
      const result = await flashScreen();
      console.log("🧪 Manual test result:", result);
      addMessage(`🧪 Test: ${result}`, "assistant");
      return result;
    } catch (error) {
      console.error("🧪 Manual test error:", error);
      addMessage(`🧪 Test Error: ${error}`, "assistant");
    }
  };

  const testChangeBrightness = async (value: string) => {
    console.log("🧪 MANUAL TEST: changeBrightness with", value);
    try {
      const result = await changeBrightness(value);
      console.log("🧪 Manual test result:", result);
      addMessage(`🧪 Test: ${result}`, "assistant");
      return result;
    } catch (error) {
      console.error("🧪 Manual test error:", error);
      addMessage(`🧪 Test Error: ${error}`, "assistant");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <View style={[
                styles.statusIndicator,
                { backgroundColor: conversation.status === "connected" ? "#10B981" : conversation.status === "connecting" ? "#F59E0B" : "#EF4444" }
              ]} />
              <Text style={styles.headerTitle}>AI Conversation</Text>
            </View>
            <View style={styles.headerRight}>
              {conversation.status === "connected" && (
                <TouchableOpacity 
                  onPress={() => setShowTestButtons(!showTestButtons)} 
                  style={styles.testToggleButton}
                >
                  <Ionicons name="flask" size={18} color="#3B82F6" />
                </TouchableOpacity>
              )}
              {conversation.status === "connected" && (
                <TouchableOpacity onPress={endConversation} style={styles.endButton}>
                  <Ionicons name="close" size={20} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>
          </View>
          {showTestButtons && conversation.status === "connected" && (
            <View style={styles.testButtonsContainer}>
              <TouchableOpacity style={styles.testBtn} onPress={testBatteryLevel}>
                <Text style={styles.testBtnText}>Test Battery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.testBtn} onPress={testFlashScreen}>
                <Text style={styles.testBtnText}>Test Flash</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.testBtn} onPress={() => testChangeBrightness("maximum")}>
                <Text style={styles.testBtnText}>Bright Max</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Chat Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 && conversation.status === "connected" && (
            <View style={styles.emptyState}>
              <Ionicons name="chatbubbles-outline" size={64} color="#9CA3AF" />
              <Text style={styles.emptyStateText}>Start a conversation</Text>
              <Text style={styles.emptyStateSubtext}>Ask me anything or use the microphone</Text>
            </View>
          )}

          {messages.length === 0 && conversation.status === "disconnected" && (
            <View style={styles.emptyState}>
              <Ionicons name="mic-outline" size={64} color="#9CA3AF" />
              <Text style={styles.emptyStateText}>Ready to chat</Text>
              <Text style={styles.emptyStateSubtext}>Tap the button below to start</Text>
            </View>
          )}

          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                message.role === "user" ? styles.userMessageWrapper : styles.assistantMessageWrapper
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  message.role === "user" ? styles.userMessage : styles.assistantMessage
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    message.role === "user" ? styles.userMessageText : styles.assistantMessageText
                  ]}
                >
                  {message.text}
                </Text>
              </View>
            </View>
          ))}

          {isSpeaking && (
            <View style={styles.assistantMessageWrapper}>
              <View style={[styles.messageBubble, styles.assistantMessage, styles.typingIndicator]}>
                <View style={styles.typingDots}>
                  <View style={[styles.dot, typingDot === 0 && styles.dotActive]} />
                  <View style={[styles.dot, typingDot === 1 && styles.dotActive]} />
                  <View style={[styles.dot, typingDot === 2 && styles.dotActive]} />
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        {conversation.status === "connected" ? (
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                value={textInput}
                onChangeText={setTextInput}
                placeholder="Type a message..."
                placeholderTextColor="#9CA3AF"
                multiline
                maxLength={500}
                onSubmitEditing={handleSubmitText}
                returnKeyType="send"
              />
              {textInput.trim() ? (
                <TouchableOpacity
                  onPress={handleSubmitText}
                  style={styles.sendButton}
                  disabled={!textInput.trim()}
                >
                  <Ionicons name="send" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.micButton}
                  disabled={!isListening}
                >
                  <Ionicons 
                    name={isListening ? "mic" : "mic-off"} 
                    size={24} 
                    color={isListening ? "#10B981" : "#9CA3AF"} 
                  />
                </TouchableOpacity>
              )}
            </View>
            {isListening && (
              <Text style={styles.listeningIndicator}>
                <Ionicons name="mic" size={12} color="#10B981" /> Listening...
              </Text>
            )}
            {isSpeaking && (
              <Text style={styles.speakingIndicator}>
                <Ionicons name="volume-high" size={12} color="#8B5CF6" /> AI Speaking...
              </Text>
            )}
            {conversation.status === "connected" && (
              <TouchableOpacity
                onPress={endConversation}
                style={styles.endButtonBottom}
              >
                <Ionicons name="stop-circle" size={16} color="#EF4444" />
                <Text style={styles.endButtonText}>End</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.startContainer}>
            <TouchableOpacity
              style={[styles.startButton, !canStart && styles.disabledButton]}
              onPress={startConversation}
              disabled={!canStart}
            >
              <Ionicons name="mic" size={24} color="#FFFFFF" />
              <Text style={styles.startButtonText}>
                {isStarting ? "Starting..." : "Start Conversation"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <ElevenLabsProvider>
      <ConversationScreen />
    </ElevenLabsProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    paddingTop: 30,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  testToggleButton: {
    padding: 4,
  },
  endButton: {
    padding: 4,
  },
  testButtonsContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  testBtn: {
    backgroundColor: "#3B82F6",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    flex: 1,
  },
  testBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 8,
  },
  messageWrapper: {
    marginBottom: 16,
    flexDirection: "row",
  },
  userMessageWrapper: {
    justifyContent: "flex-end",
  },
  assistantMessageWrapper: {
    justifyContent: "flex-start",
  },
  messageBubble: {
    maxWidth: "80%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
  },
  userMessage: {
    backgroundColor: "#3B82F6",
    borderBottomRightRadius: 4,
  },
  assistantMessage: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageText: {
    color: "#FFFFFF",
  },
  assistantMessageText: {
    color: "#111827",
  },
  typingIndicator: {
    paddingVertical: 16,
  },
  typingDots: {
    flexDirection: "row",
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#9CA3AF",
    opacity: 0.4,
  },
  dotActive: {
    opacity: 1,
    backgroundColor: "#3B82F6",
  },
  inputContainer: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#F3F4F6",
    borderRadius: 24,
    paddingHorizontal: 4,
    paddingVertical: 4,
    minHeight: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 120,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },
  listeningIndicator: {
    fontSize: 12,
    color: "#10B981",
    marginTop: 8,
    marginLeft: 16,
    fontWeight: "500",
  },
  speakingIndicator: {
    fontSize: 12,
    color: "#8B5CF6",
    marginTop: 8,
    marginLeft: 16,
    fontWeight: "500",
  },
  endButtonBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    marginLeft: 16,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  endButtonText: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "600",
  },
  startContainer: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
  },
  startButton: {
    backgroundColor: "#3B82F6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: "#9CA3AF",
    shadowOpacity: 0,
    elevation: 0,
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
