import VoiceRecorderButton from "./components/VoiceRecorderButton";
import React, { useState, createContext, useContext, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./components/LoginPage";
import {
  Sun,
  Moon,
  Home,
  MessageSquare,
  Heart,
  Dumbbell,
  FileText,
  Menu,
  X,
  Send,
  AlertCircle,
  Phone,
  MapPin,
  Activity,
  ExternalLink,
  Calendar,
  RefreshCw,
  Loader2,
  Wind,
  Shield,
  Bone,
  Thermometer,
  Sparkles,
  Paperclip,
  XCircle,
  Image as ImageIcon,
  LogIn,
} from "lucide-react";
import { getYogaRecommendation } from "./services/yoga";
import { getHealthSchemes } from "./services/schemes";
import { sendChatMessage } from "./services/chat";
import { processFile, formatFileSize } from "./utils/fileProcessor";
import MapWithHospitals from "./components/MapWithHospitals";
import {
  comprehensivePrakritiQuestions,
  doshaInfo,
} from "./data/prakritiQuestions";
import {
  emergencyGuides,
  emergencyCategories,
  quickReference,
} from "./data/emergencyGuides";

// Theme Context
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => setIsDark(!isDark);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <div className={isDark ? "dark" : ""}>{children}</div>
    </ThemeContext.Provider>
  );
};

const useTheme = () => useContext(ThemeContext);

// Mock Data
const mockChatResponses = [
  "Based on Ayurvedic principles, I can help you understand your dosha and recommend personalized wellness practices.",
  "Your symptoms suggest an imbalance in Vata dosha. I recommend warm foods, regular sleep, and gentle yoga.",
  "For Pitta balance, try cooling foods like cucumber, mint, and avoid spicy foods. Meditation can also help.",
  "Kapha imbalance benefits from light, warm foods and energizing exercises like brisk walking or dancing.",
];

const yogaPoses = [
  {
    name: "Surya Namaskar",
    description: "Sun Salutation - Complete body workout",
    benefits: "Improves flexibility, strength",
  },
  {
    name: "Tadasana",
    description: "Mountain Pose - Foundation pose",
    benefits: "Improves posture, balance",
  },
  {
    name: "Vrikshasana",
    description: "Tree Pose - Balance pose",
    benefits: "Enhances focus, leg strength",
  },
  {
    name: "Bhujangasana",
    description: "Cobra Pose - Backbend",
    benefits: "Strengthens spine, opens chest",
  },
];

const schemes = [
  {
    name: "Ayushman Bharat (PM-JAY)",
    description: "Health insurance for economically vulnerable families",
    coverage: "₹5 lakh per family per year",
    eligibility: "Based on SECC database",
  },
  {
    name: "Jan Aushadhi Scheme",
    description: "Affordable generic medicines",
    coverage: "Up to 90% cheaper than branded medicines",
    eligibility: "Available to all citizens",
  },
];

// Navigation Component
const Navigation = ({ currentPage, setCurrentPage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Home", icon: Home, page: "home" },
    { name: "Chat", icon: MessageSquare, page: "chat" },
    { name: "Prakriti Test", icon: Activity, page: "prakriti" },
    { name: "Emergency", icon: AlertCircle, page: "emergency" },
    { name: "Yoga", icon: Dumbbell, page: "yoga" },
    { name: "Hospitals", icon: MapPin, page: "map" },
    { name: "Schemes", icon: FileText, page: "schemes" },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`${
        isDark
          ? "bg-gray-800/95 backdrop-blur-md"
          : "bg-primary-600/95 backdrop-blur-md"
      } text-white shadow-lg sticky top-0 z-50 border-b ${
        isDark ? "border-gray-700" : "border-primary-700"
      }`}
    >
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2"
        >
          <div className="p-2 bg-white/10 rounded-lg">
            <Heart className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-display font-bold">VedaTech</h1>
        </motion.div>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item, idx) => (
            <motion.button
              key={item.page}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setCurrentPage(item.page)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                currentPage === item.page
                  ? "bg-white/20 text-white"
                  : "hover:bg-white/10 text-white/90"
              }`}
            >
              <item.icon size={18} />
              <span className="font-medium">{item.name}</span>
              {currentPage === item.page && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white/20 rounded-xl -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </motion.button>
          ))}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="ml-4 p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </motion.button>
          
          {/* User Info & Logout */}
          <div className="ml-4 flex items-center gap-3">
            <div className="text-sm">
              <div className="text-white/90">Welcome back,</div>
              <div className="font-medium text-white">{user?.name}</div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              className="px-3 py-2 text-sm bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
            >
              Logout
            </motion.button>
          </div>
        </div>

        <button
          className="md:hidden p-2 hover:bg-white/10 rounded-xl transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10"
          >
            <div className="container mx-auto px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <motion.button
                  key={item.page}
                  whileHover={{ x: 5 }}
                  onClick={() => {
                    setCurrentPage(item.page);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-3 w-full p-3 rounded-xl transition-colors ${
                    currentPage === item.page
                      ? "bg-white/20"
                      : "hover:bg-white/10"
                  }`}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </motion.button>
              ))}
              <motion.button
                whileHover={{ x: 5 }}
                onClick={toggleTheme}
                className="flex items-center gap-3 w-full p-3 hover:bg-white/10 rounded-xl transition-colors"
              >
                {isDark ? (
                  <>
                    <Sun size={20} /> <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon size={20} /> <span>Dark Mode</span>
                  </>
                )}
              </motion.button>
              
              {/* Mobile User Info & Logout */}
              <div className="border-t border-white/10 pt-3 mt-3">
                <div className="text-white/90 text-sm mb-2 px-3">
                  Welcome, {user?.name}
                </div>
                <motion.button
                  whileHover={{ x: 5 }}
                  onClick={logout}
                  className="flex items-center gap-3 w-full p-3 hover:bg-white/10 rounded-xl transition-colors text-white/90"
                >
                  <LogIn size={20} className="rotate-180" />
                  <span>Logout</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

// Home Page
const HomePage = ({ setCurrentPage }) => {
  const { isDark } = useTheme();
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  const features = [
    {
      icon: Activity,
      title: "Discover Your Prakriti",
      description:
        "Take our comprehensive 24-question dosha assessment to understand your unique constitution",
      color: "primary",
      page: "prakriti",
    },
    {
      icon: MessageSquare,
      title: "AI Health Advisor",
      description:
        "Chat with our intelligent Ayurvedic assistant for personalized wellness advice",
      color: "accent",
      page: "chat",
    },
    {
      icon: AlertCircle,
      title: "Emergency Care",
      description:
        "Comprehensive emergency guides with step-by-step instructions for critical situations",
      color: "medical",
      page: "emergency",
    },
    {
      icon: MapPin,
      title: "Find Hospitals",
      description:
        "Locate nearby hospitals and healthcare facilities with real-time mapping",
      color: "primary",
      page: "map",
    },
    {
      icon: Dumbbell,
      title: "Yoga & Wellness",
      description:
        "Get personalized yoga recommendations based on your health concerns",
      color: "accent",
      page: "yoga",
    },
    {
      icon: FileText,
      title: "Health Schemes",
      description:
        "Access information about government health schemes and benefits",
      color: "primary",
      page: "schemes",
    },
  ];

  return (
    <div
      className={`min-h-screen ${
        isDark
          ? "bg-gray-900"
          : "bg-gradient-to-br from-primary-50 via-white to-accent-50"
      }`}
    >
      {/* Hero Section */}
      <section className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto py-16 md:py-24"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-block mb-6"
          >
            <div className="p-4 bg-primary-100 dark:bg-primary-900/30 rounded-2xl inline-block">
              <Sparkles
                className="text-primary-600 dark:text-primary-400"
                size={48}
              />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-display font-bold mb-6 text-gradient-primary"
          >
            Welcome to VedaTech
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`text-xl md:text-2xl mb-12 max-w-3xl mx-auto ${
              isDark ? "text-gray-300" : "text-gray-600"
            }`}
          >
            Your AI-powered companion for Ayurvedic wisdom and modern
            healthcare. Discover your dosha, get personalized wellness advice,
            and access emergency healthcare information.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentPage("chat")}
              className="btn-primary text-lg px-8 py-4"
            >
              Get Started
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentPage("prakriti")}
              className="btn-secondary text-lg px-8 py-4"
            >
              Take Prakriti Test
            </motion.button>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section ref={ref} className="section-container">
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-12 text-gradient-primary">
            Our Features
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              const colorClasses = {
                primary:
                  "text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30",
                accent:
                  "text-accent-600 dark:text-accent-400 bg-accent-100 dark:bg-accent-900/30",
                medical:
                  "text-medical-600 dark:text-medical-400 bg-medical-100 dark:bg-medical-900/30",
              };

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                  onClick={() => setCurrentPage(feature.page)}
                  className="card-hover cursor-pointer group"
                >
                  <div
                    className={`p-4 ${
                      colorClasses[feature.color]
                    } rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <Icon size={32} />
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-2">
                    {feature.title}
                  </h3>
                  <p
                    className={`${isDark ? "text-gray-400" : "text-gray-600"}`}
                  >
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="section-container">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          className="gradient-primary rounded-3xl p-8 md:p-12 text-center text-white max-w-4xl mx-auto"
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Ready to Start Your Wellness Journey?
          </h2>
          <p className="text-lg mb-8 text-white/90">
            Get personalized health recommendations based on your unique
            constitution
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentPage("chat")}
            className="bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-shadow"
          >
            Chat with AI Advisor
          </motion.button>
        </motion.div>
      </section>
    </div>
  );
};

// Chat Page
const ChatPage = ({ setCurrentPage }) => {
  const { isDark } = useTheme();
  const [messages, setMessages] = useState([
    {
      type: "ai",
      text: "Namaste! I am your VedaTech AI assistant. I can help you with general health questions (Normal Mode) or Ayurvedic wellness advice (Ayurveda Mode). How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chatMode, setChatMode] = useState("normal"); // 'normal' or 'ayurveda'
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileProcessing, setFileProcessing] = useState(false);
  const fileInputRef = React.useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      return;
    }

    setFileProcessing(true);
    setError("");

    try {
      const processedFile = await processFile(file);
      // Keep both processed content and the original raw File for multipart upload
      setSelectedFile({ ...processedFile, rawFile: file });
    } catch (err) {
      setError(err.message || "Failed to process file. Please try again.");
    } finally {
      setFileProcessing(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const sendMessage = async () => {
    if ((!input.trim() && !selectedFile) || loading) return;

    const userMessage =
      input.trim() ||
      (selectedFile
        ? `Please analyze this ${selectedFile.type} file: ${selectedFile.fileName}`
        : "");

    // Construct NEW message object
    const newUserMessage = {
      type: "user",
      text: userMessage,
      file: selectedFile
        ? { name: selectedFile.fileName, type: selectedFile.type }
        : null,
    };

    // Update UI immediately
    setMessages((prev) => [...prev, newUserMessage]);
    setInput("");
    setLoading(true);
    setError("");

    // Add placeholder AI message
    setMessages((prev) => [
      ...prev,
      { type: "ai", text: "...", loading: true },
    ]);

    try {
      // FIX: use updated conversation history
      const updatedHistory = [...messages, newUserMessage];

      const response = await sendChatMessage(
        userMessage,
        chatMode,
        updatedHistory,
        selectedFile
      );

      const doctorKeywords = [
        "doctor",
        "physician",
        "medical professional",
        "healthcare provider",
        "consult a doctor",
        "see a doctor",
        "seek medical",
        "emergency",
        "urgent",
        "hospital",
        "clinic",
        "medical attention",
      ];
      const suggestsDoctor = doctorKeywords.some((keyword) =>
        response.toLowerCase().includes(keyword.toLowerCase())
      );

      // Replace loading message with actual response
      setMessages((prev) => {
        const withoutLoading = prev.filter((msg) => !msg.loading);
        return [
          ...withoutLoading,
          { type: "ai", text: response, suggestsDoctor },
        ];
      });

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setMessages((prev) => prev.filter((msg) => !msg.loading));
      setError(
        err.message || "Sorry, unable to get response. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      sendMessage();
    }
  };

  return (
    <div
      className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-gray-50"} p-4`}
    >
      <div className="container mx-auto max-w-4xl">
        <div
          className={`${
            isDark ? "bg-gray-800" : "bg-white"
          } rounded-lg shadow-lg h-[700px] flex flex-col`}
        >
          {/* Header with Mode Selection */}
          <div
            className={`p-4 ${
              isDark ? "bg-gray-700" : "bg-green-600"
            } text-white rounded-t-lg`}
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-xl font-semibold">AI Health Advisor</h2>

              {/* Mode Selection */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setChatMode("normal");
                    setMessages([
                      {
                        type: "ai",
                        text: "Switched to Normal Mode. I can help you with general health questions. What would you like to know?",
                      },
                    ]);
                  }}
                  className={`px-4 py-2 rounded-lg transition text-sm font-medium ${
                    chatMode === "normal"
                      ? "bg-white text-green-600"
                      : "bg-green-700 hover:bg-green-800"
                  }`}
                >
                  Normal Mode
                </button>
                <button
                  onClick={() => {
                    setChatMode("ayurveda");
                    setMessages([
                      {
                        type: "ai",
                        text: "Switched to Ayurveda Mode. I can provide Ayurvedic wellness advice. Note: RAG integration coming soon for enhanced Ayurvedic knowledge. How can I help you?",
                      },
                    ]);
                  }}
                  className={`px-4 py-2 rounded-lg transition text-sm font-medium ${
                    chatMode === "ayurveda"
                      ? "bg-white text-green-600"
                      : "bg-green-700 hover:bg-green-800"
                  }`}
                >
                  Ayurveda Mode
                </button>
              </div>
            </div>
          </div>
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.type === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-xs md:max-w-md px-4 py-3 rounded-lg ${
                    msg.type === "user"
                      ? "bg-green-600 text-white"
                      : isDark
                      ? "bg-gray-700 text-white"
                      : "bg-gray-200 text-gray-800"
                  }`}
                >
                  {msg.loading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="animate-spin" size={16} />
                      <span>Thinking...</span>
                    </div>
                  ) : (
                    <>
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                      {msg.file && (
                        <div className="mt-2 text-xs opacity-80 flex items-center gap-1">
                          <FileText size={12} />
                          {msg.file.name} ({msg.file.type})
                        </div>
                      )}
                    </>
                  )}
                </div>
                {/* Show "Find Hospitals" button for AI messages that suggest doctor consultation */}
                {msg.type === "ai" &&
                  !msg.loading &&
                  msg.suggestsDoctor &&
                  setCurrentPage && (
                    <button
                      onClick={() => setCurrentPage("map")}
                      className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm flex items-center gap-2 shadow-md"
                    >
                      <MapPin size={16} />
                      Find Nearby Hospitals
                    </button>
                  )}
              </div>
            ))}
          </div>
          {/* Error Message */}
          {error && (
            <div className="px-4 py-2 bg-red-100 border-l-4 border-red-500 text-red-700 text-sm">
              {error}
            </div>
          )}
          {/* Selected File Preview */}
          {selectedFile && (
            <div
              className={`px-4 py-2 ${
                isDark ? "bg-gray-700" : "bg-gray-100"
              } border-t border-gray-300`}
            >
              <div
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  isDark ? "bg-gray-600" : "bg-white"
                } border ${isDark ? "border-gray-500" : "border-gray-300"}`}
              >
                {selectedFile.type === "image" ? (
                  <ImageIcon className="text-green-600" size={20} />
                ) : (
                  <FileText className="text-green-600" size={20} />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {selectedFile.fileName}
                  </div>
                  <div className="text-xs text-gray-500">
                    {selectedFile.type.toUpperCase()} •{" "}
                    {formatFileSize(selectedFile.fileSize || 0)}
                  </div>
                </div>
                <button
                  onClick={removeFile}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-500 rounded transition"
                  disabled={loading || fileProcessing}
                >
                  <XCircle size={18} className="text-red-500" />
                </button>
              </div>
            </div>
          )}
          {/* Input Area */}
          <div
            className={`p-4 ${isDark ? "bg-gray-700" : "bg-gray-100"} border-t`}
          >
            <div className="flex space-x-2">
              {/* File upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
                disabled={loading || fileProcessing}
              />

              <label
                htmlFor="file-upload"
                className={`px-4 py-2 rounded-lg border cursor-pointer transition flex items-center gap-2 ${
                  isDark
                    ? "bg-gray-600 border-gray-500 text-white hover:bg-gray-500"
                    : "bg-white border-gray-300 hover:bg-gray-50"
                } ${
                  loading || fileProcessing
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
              >
                {fileProcessing ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Paperclip size={18} />
                )}
              </label>

              {/* Text input */}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  chatMode === "normal"
                    ? "Ask about your health..."
                    : "Ask about Ayurveda..."
                }
                disabled={loading || fileProcessing}
                className={`flex-1 px-4 py-2 rounded-lg border ${
                  isDark
                    ? "bg-gray-600 border-gray-500 text-white"
                    : "bg-white border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-green-600 disabled:opacity-50`}
              />

              {/* 🎤 Voice button (THIS WAS MISSING) */}
              <VoiceRecorderButton
                disabled={loading || fileProcessing}
                onTranscript={(text) => {
                  setInput((prev) => (prev ? prev + " " + text : text));
                }}
              />

              {/* Send button */}
              <button
                onClick={sendMessage}
                disabled={loading || (!input.trim() && !selectedFile)}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>

            <div className="mt-2 text-xs text-gray-500">
              Supported: Images (JPG, PNG, etc.), PDF, DOC, DOCX, TXT (Max 10MB)
            </div>
          </div>{" "}
          {/* closes input area */}
        </div>{" "}
        {/* closes chat container */}
      </div>
    </div>
  );
};
{
  /* <-- THIS closes the ChatPage component */
}

// Prakriti Test Page
const PrakritiPage = () => {
  const { isDark } = useTheme();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [detailedResult, setDetailedResult] = useState(null);

  const handleAnswer = (dosha, weight = 1) => {
    const questionId = comprehensivePrakritiQuestions[currentQuestion].id;
    const newAnswers = { ...answers, [questionId]: { dosha, weight } };
    setAnswers(newAnswers);

    if (currentQuestion < comprehensivePrakritiQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResult(newAnswers);
    }
  };

  const calculateResult = (finalAnswers) => {
    const scores = { vata: 0, pitta: 0, kapha: 0 };

    // Calculate weighted scores
    Object.values(finalAnswers).forEach(({ dosha, weight }) => {
      scores[dosha] += weight;
    });

    // Find dominant and secondary doshas
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const dominant = sorted[0][0];
    const secondary = sorted[1][1] > 0 ? sorted[1][0] : null;

    const totalScore = scores.vata + scores.pitta + scores.kapha;
    const percentages = {
      vata: Math.round((scores.vata / totalScore) * 100),
      pitta: Math.round((scores.pitta / totalScore) * 100),
      kapha: Math.round((scores.kapha / totalScore) * 100),
    };

    setDetailedResult({
      dominant,
      secondary,
      scores,
      percentages,
      doshaData: doshaInfo[dominant],
    });
    setResult(dominant);
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
    setDetailedResult(null);
  };

  if (result && detailedResult) {
    const { dominant, secondary, percentages, doshaData } = detailedResult;

    return (
      <div
        className={`min-h-screen ${
          isDark
            ? "bg-gray-900 text-white"
            : "bg-gradient-to-br from-green-50 to-blue-50"
        } p-4 py-8`}
      >
        <div className="container mx-auto max-w-4xl">
          <div
            className={`${
              isDark ? "bg-gray-800" : "bg-white"
            } rounded-lg shadow-lg p-8`}
          >
            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold mb-2 capitalize text-green-600">
                Your Prakriti: {dominant}
              </h2>
              {secondary && (
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  Secondary: {secondary} ({percentages[secondary]}%)
                </p>
              )}
            </div>

            {/* Dosha Scores */}
            <div className="mb-8 grid grid-cols-3 gap-4">
              {["vata", "pitta", "kapha"].map((dosha) => (
                <div
                  key={dosha}
                  className={`p-4 rounded-lg ${
                    isDark ? "bg-gray-700" : "bg-gray-50"
                  }`}
                >
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold capitalize">{dosha}</span>
                    <span className="text-green-600 font-bold">
                      {percentages[dosha]}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        dosha === "vata"
                          ? "bg-blue-500"
                          : dosha === "pitta"
                          ? "bg-red-500"
                          : "bg-yellow-500"
                      }`}
                      style={{ width: `${percentages[dosha]}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-2xl font-semibold mb-3">
                About Your Constitution
              </h3>
              <p className="text-lg mb-4">{doshaData.description}</p>

              <h4 className="text-xl font-semibold mb-2 mt-4">
                Key Characteristics:
              </h4>
              <ul className="list-disc list-inside space-y-1 mb-4">
                {doshaData.characteristics.map((char, idx) => (
                  <li key={idx}>{char}</li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="text-xl font-semibold mb-2">
                  Diet Recommendations
                </h4>
                <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                  {doshaData.recommendations.diet}
                </p>
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Lifestyle</h4>
                <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                  {doshaData.recommendations.lifestyle}
                </p>
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Exercise</h4>
                <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                  {doshaData.recommendations.exercise}
                </p>
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Beneficial Herbs</h4>
                <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                  {doshaData.recommendations.herbs}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center mt-8">
              <button
                onClick={resetTest}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Retake Test
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = comprehensivePrakritiQuestions[currentQuestion];
  const progress =
    ((currentQuestion + 1) / comprehensivePrakritiQuestions.length) * 100;

  return (
    <div
      className={`min-h-screen ${
        isDark
          ? "bg-gray-900 text-white"
          : "bg-gradient-to-br from-green-50 to-blue-50"
      } p-4`}
    >
      <div className="container mx-auto max-w-2xl">
        <div
          className={`${
            isDark ? "bg-gray-800" : "bg-white"
          } rounded-lg shadow-lg p-8`}
        >
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>
                Question {currentQuestion + 1} of{" "}
                {comprehensivePrakritiQuestions.length}
              </span>
              <span className="text-xs text-gray-500 capitalize">
                {question.category}
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-6">{question.question}</h2>

          <div className="space-y-4">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option.dosha, option.weight || 1)}
                className={`w-full p-4 text-left rounded-lg border-2 transition ${
                  isDark
                    ? "border-gray-600 hover:border-green-600 hover:bg-gray-700"
                    : "border-gray-200 hover:border-green-600 hover:bg-green-50"
                }`}
              >
                {option.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Emergency Page
const EmergencyPage = ({ setCurrentPage }) => {
  const { isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter guides based on search and category
  const filteredGuides = Object.values(emergencyGuides).filter((guide) => {
    const matchesCategory =
      !selectedCategory || guide.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (guide.symptoms &&
        guide.symptoms.some((s) =>
          s.toLowerCase().includes(searchQuery.toLowerCase())
        ));
    return matchesCategory && matchesSearch;
  });

  const handleCallEmergency = (number) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-gray-900 text-white" : "bg-gray-50"
      } p-4 pb-8`}
    >
      <div className="container mx-auto max-w-6xl">
        {/* Emergency Helpline Banner */}
        <div
          className={`${
            isDark ? "bg-red-900" : "bg-red-600"
          } text-white p-6 rounded-lg mb-6 shadow-lg`}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <Phone size={48} />
              <div>
                <h2 className="text-3xl font-bold">Emergency Helpline: 108</h2>
                <p className="text-lg">Available 24/7 across India</p>
              </div>
            </div>
            <button
              onClick={() => handleCallEmergency("108")}
              className="px-6 py-3 bg-white text-red-600 rounded-lg hover:bg-gray-100 font-bold text-lg transition"
            >
              Call 108 Now
            </button>
          </div>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {Object.values(quickReference).map((contact, idx) => (
            <button
              key={idx}
              onClick={() =>
                handleCallEmergency(contact.number.replace(/-/g, ""))
              }
              className={`p-4 rounded-lg shadow-md text-center transition hover:scale-105 ${
                isDark
                  ? "bg-gray-800 hover:bg-gray-700"
                  : "bg-white hover:shadow-lg"
              }`}
            >
              <div className="font-bold text-lg text-red-600 mb-1">
                {contact.number}
              </div>
              <div className="text-sm">{contact.name}</div>
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search emergency guides (e.g., heart attack, choking, burn)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full px-4 py-3 rounded-lg border-2 ${
              isDark
                ? "bg-gray-800 border-gray-600 text-white"
                : "bg-white border-gray-300"
            } focus:outline-none focus:border-red-500`}
          />
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg transition ${
                !selectedCategory
                  ? "bg-red-600 text-white"
                  : isDark
                  ? "bg-gray-700 text-white"
                  : "bg-gray-200"
              }`}
            >
              All
            </button>
            {emergencyCategories.map((category) => {
              const iconMap = {
                Heart: Heart,
                Wind: Wind,
                Bone: Bone,
                Activity: Activity,
                Shield: Shield,
                Thermometer: Thermometer,
              };
              const Icon = iconMap[category.iconName] || AlertCircle;
              const colorMap = {
                red: "bg-red-600",
                blue: "bg-blue-600",
                orange: "bg-orange-600",
                green: "bg-green-600",
                purple: "bg-purple-600",
                yellow: "bg-yellow-600",
              };
              const bgColor = colorMap[category.color] || "bg-gray-600";
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                    selectedCategory === category.id
                      ? `${bgColor} text-white`
                      : isDark
                      ? "bg-gray-700 text-white"
                      : "bg-gray-200"
                  }`}
                >
                  <Icon size={18} />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Emergency Guides Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGuides.map((guide) => {
            const category = emergencyCategories.find(
              (c) => c.id === guide.category
            );
            const iconMap = {
              Heart: Heart,
              Wind: Wind,
              Bone: Bone,
              Activity: Activity,
              Shield: Shield,
              Thermometer: Thermometer,
            };
            const CategoryIcon = category
              ? iconMap[category.iconName] || AlertCircle
              : AlertCircle;
            const iconColorMap = {
              red: "text-red-600",
              blue: "text-blue-600",
              orange: "text-orange-600",
              green: "text-green-600",
              purple: "text-purple-600",
              yellow: "text-yellow-600",
            };
            const iconColor = category
              ? iconColorMap[category.color] || "text-red-600"
              : "text-red-600";

            return (
              <button
                key={guide.id}
                onClick={() => setSelectedGuide(guide)}
                className={`p-6 rounded-lg shadow-lg text-left transition transform hover:scale-105 ${
                  isDark
                    ? "bg-gray-800 hover:bg-gray-700"
                    : "bg-white hover:shadow-xl"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <CategoryIcon className={iconColor} size={32} />
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      guide.severity === "critical"
                        ? "bg-red-100 text-red-800"
                        : guide.severity === "moderate"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {guide.severity || "minor"}
                  </span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{guide.title}</h3>
                {guide.symptoms && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {guide.symptoms.slice(0, 2).join(", ")}...
                  </p>
                )}
                <div className="text-sm text-red-600 font-semibold mt-2">
                  View Guide →
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed Guide Modal */}
        {selectedGuide && (
          <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto"
            onClick={() => setSelectedGuide(null)}
          >
            <div
              className={`${
                isDark ? "bg-gray-800" : "bg-white"
              } rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto my-8`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    {selectedGuide.title}
                  </h2>
                  <span
                    className={`px-3 py-1 rounded text-sm font-semibold ${
                      selectedGuide.severity === "critical"
                        ? "bg-red-100 text-red-800"
                        : selectedGuide.severity === "moderate"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {selectedGuide.severity || "minor"} severity
                  </span>
                </div>
                <button
                  onClick={() => setSelectedGuide(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Symptoms */}
              {selectedGuide.symptoms && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                    <AlertCircle size={20} className="text-red-600" />
                    Symptoms
                  </h3>
                  <ul className="list-disc list-inside space-y-2">
                    {selectedGuide.symptoms.map((symptom, idx) => (
                      <li
                        key={idx}
                        className={isDark ? "text-gray-300" : "text-gray-700"}
                      >
                        {symptom}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Steps */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                  <Activity size={20} className="text-green-600" />
                  What to Do
                </h3>
                <div className="space-y-3">
                  {selectedGuide.steps.map((step) => (
                    <div
                      key={step.step}
                      className={`p-4 rounded-lg border-l-4 ${
                        step.important
                          ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                          : "border-gray-300 bg-gray-50 dark:bg-gray-700/50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`font-bold text-lg ${
                            step.important ? "text-red-600" : "text-gray-600"
                          }`}
                        >
                          {step.step}.
                        </span>
                        <p
                          className={`flex-1 ${
                            isDark ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          {step.action}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CPR Details */}
              {selectedGuide.cprDetails && (
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h3 className="text-xl font-semibold mb-3">CPR Details</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {Object.entries(selectedGuide.cprDetails).map(
                      ([key, value]) => (
                        <div key={key}>
                          <span className="font-semibold capitalize">
                            {key.replace(/([A-Z])/g, " $1")}:{" "}
                          </span>
                          <span>{value}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* FAST Check for Stroke */}
              {selectedGuide.fastCheck && (
                <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <h3 className="text-xl font-semibold mb-3">FAST Check</h3>
                  <div className="space-y-2">
                    {Object.entries(selectedGuide.fastCheck).map(
                      ([key, value]) => (
                        <div key={key}>
                          <span className="font-bold uppercase">{key}: </span>
                          <span>{value}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Don'ts */}
              {selectedGuide.donts && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3 text-red-600">
                    ⚠️ Important: Do Not
                  </h3>
                  <ul className="list-disc list-inside space-y-2">
                    {selectedGuide.donts.map((dont, idx) => (
                      <li
                        key={idx}
                        className={isDark ? "text-gray-300" : "text-gray-700"}
                      >
                        {dont}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* When to Call */}
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border-l-4 border-red-500">
                <h3 className="text-xl font-semibold mb-2 text-red-600">
                  When to Call 108
                </h3>
                <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                  {selectedGuide.whenToCall}
                </p>
                {selectedGuide.poisonControl && (
                  <p className="mt-2">
                    <span className="font-semibold">Poison Control: </span>
                    {selectedGuide.poisonControl}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => handleCallEmergency("108")}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold transition"
                >
                  Call 108 Emergency
                </button>
                <button
                  onClick={() => setSelectedGuide(null)}
                  className="px-6 py-3 bg-gray-300 dark:bg-gray-600 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Map Page with Hospitals
const MapPage = () => {
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-gray-50"}`}>
      <div className="container mx-auto p-4">
        <MapWithHospitals isDark={isDark} />
      </div>
    </div>
  );
};

// Yoga Page
const YogaPage = () => {
  const { isDark } = useTheme();
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState("");
  const [error, setError] = useState("");

  const getAIRecommendation = async () => {
    if (!problem.trim()) {
      setError("Please enter a health concern or problem.");
      return;
    }

    setLoading(true);
    setRecommendation("");
    setError("");

    try {
      console.log("Fetching recommendation for:", problem);
      const response = await getYogaRecommendation(problem);
      console.log("Received recommendation:", {
        type: typeof response,
        length: response?.length,
        isEmpty: !response || response.trim() === "",
        preview: response?.substring(0, 100),
      });

      if (!response || response.trim() === "") {
        throw new Error(
          "Received empty response from server. Please try again."
        );
      }

      setRecommendation(response);
    } catch (err) {
      console.error("Error fetching recommendation:", err);
      setError(
        err.message ||
          "Sorry, unable to fetch recommendations. Please try again."
      );
      setRecommendation("");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      getAIRecommendation();
    }
  };

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-gray-900 text-white" : "bg-gray-50"
      } p-4`}
    >
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold mb-8 text-center">Yoga & Wellness</h1>

        {/* AI Recommendation Section */}
        <div
          className={`${
            isDark ? "bg-gray-800" : "bg-white"
          } rounded-lg shadow-lg p-6 mb-8`}
        >
          <h2 className="text-2xl font-semibold mb-4">
            Get Personalized Yoga & Wellness Recommendations
          </h2>
          <p className={`${isDark ? "text-gray-300" : "text-gray-600"} mb-4`}>
            Describe your health concern or wellness goal, and get AI-powered
            recommendations for yoga poses, breathing exercises, and Ayurvedic
            tips.
          </p>

          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <input
              type="text"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., back pain, stress, insomnia, weight management..."
              className={`flex-1 px-4 py-3 rounded-lg border ${
                isDark
                  ? "bg-gray-700 border-gray-600 text-white"
                  : "bg-white border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-green-600`}
              disabled={loading}
            />
            <button
              onClick={getAIRecommendation}
              disabled={loading || !problem.trim()}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              {loading ? "Getting Recommendations..." : "Get Recommendations"}
            </button>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {loading && (
            <div className="mb-4 p-4 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              <p className="mt-2">Fetching personalized recommendations...</p>
            </div>
          )}

          {recommendation && (
            <div
              className={`mt-4 p-6 rounded-lg ${
                isDark ? "bg-gray-700" : "bg-green-50"
              } border border-green-200`}
            >
              <h3 className="text-xl font-semibold mb-4 text-green-600">
                Your Personalized Recommendations:
              </h3>
              <div
                className={`prose max-w-none ${
                  isDark ? "text-gray-200" : "text-gray-800"
                }`}
              >
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {recommendation}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Static Yoga Poses Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-6 text-center">
            Popular Yoga Poses
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {yogaPoses.map((pose, idx) => (
              <div
                key={idx}
                className={`${
                  isDark ? "bg-gray-800" : "bg-white"
                } rounded-lg shadow-lg p-6`}
              >
                <h3 className="text-2xl font-semibold mb-2">{pose.name}</h3>
                <p
                  className={`${
                    isDark ? "text-gray-300" : "text-gray-600"
                  } mb-2`}
                >
                  {pose.description}
                </p>
                <p className="text-green-600 font-semibold">
                  Benefits: {pose.benefits}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Schemes Page
const SchemesPage = () => {
  const { isDark } = useTheme();
  const [schemes, setSchemes] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeTab, setActiveTab] = useState("schemes"); // 'schemes' or 'news'

  useEffect(() => {
    loadSchemes();
  }, []);

  const loadSchemes = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getHealthSchemes("all");
      setSchemes(data.curated || []);
      setNews(data.news || []);
      setLastUpdated(data.lastUpdated);
    } catch (err) {
      setError(err.message);
      // Use fallback static schemes if API fails
      setSchemes([
        {
          name: "Ayushman Bharat (PM-JAY)",
          description: "Health insurance for economically vulnerable families",
          coverage: "₹5 lakh per family per year",
          eligibility: "Based on SECC database",
          officialLink: "https://pmjay.gov.in/",
        },
        {
          name: "Jan Aushadhi Scheme",
          description: "Affordable generic medicines",
          coverage: "Up to 90% cheaper than branded medicines",
          eligibility: "Available to all citizens",
          officialLink: "https://janaushadhi.gov.in/",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-gray-900 text-white" : "bg-gray-50"
      } p-4`}
    >
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-4xl font-bold mb-4 md:mb-0">
            Government Health Schemes
          </h1>
          <div className="flex gap-2 items-center">
            {lastUpdated && (
              <span
                className={`text-sm ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Updated: {new Date(lastUpdated).toLocaleString()}
              </span>
            )}
            <button
              onClick={loadSchemes}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center gap-2"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab("schemes")}
            className={`px-4 py-2 font-semibold transition ${
              activeTab === "schemes"
                ? "border-b-2 border-green-600 text-green-600"
                : isDark
                ? "text-gray-400"
                : "text-gray-600"
            }`}
          >
            Major Schemes ({schemes.length})
          </button>
          <button
            onClick={() => setActiveTab("news")}
            className={`px-4 py-2 font-semibold transition ${
              activeTab === "news"
                ? "border-b-2 border-green-600 text-green-600"
                : isDark
                ? "text-gray-400"
                : "text-gray-600"
            }`}
          >
            Latest News ({news.length})
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-yellow-100 border border-yellow-400 text-yellow-800 rounded-lg">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <p className="mt-4">Loading health schemes...</p>
          </div>
        )}

        {!loading && activeTab === "schemes" && (
          <div className="space-y-6">
            {schemes.map((scheme, idx) => (
              <div
                key={idx}
                className={`${
                  isDark ? "bg-gray-800" : "bg-white"
                } rounded-lg shadow-lg p-6 hover:shadow-xl transition`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-2xl font-semibold flex-1">
                    {scheme.name}
                  </h3>
                  {scheme.status && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        scheme.status === "Active"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {scheme.status}
                    </span>
                  )}
                </div>

                <p
                  className={`${
                    isDark ? "text-gray-300" : "text-gray-600"
                  } mb-4`}
                >
                  {scheme.description}
                </p>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="font-semibold text-green-600 flex items-center gap-1">
                      <FileText size={16} />
                      Coverage:
                    </span>
                    <span
                      className={`ml-6 ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      {scheme.coverage}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-blue-600 flex items-center gap-1">
                      <Activity size={16} />
                      Eligibility:
                    </span>
                    <span
                      className={`ml-6 ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      {scheme.eligibility}
                    </span>
                  </div>
                  {scheme.category && (
                    <div>
                      <span className="font-semibold text-purple-600">
                        Category:
                      </span>
                      <span
                        className={`ml-2 ${
                          isDark ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        {scheme.category}
                      </span>
                    </div>
                  )}
                  {scheme.launchDate && (
                    <div>
                      <span className="font-semibold text-orange-600 flex items-center gap-1">
                        <Calendar size={16} />
                        Launched:
                      </span>
                      <span
                        className={`ml-6 ${
                          isDark ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        {scheme.launchDate}
                      </span>
                    </div>
                  )}
                </div>

                {scheme.officialLink && (
                  <a
                    href={scheme.officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Visit Official Website
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && activeTab === "news" && (
          <div className="space-y-4">
            {news.length === 0 ? (
              <div
                className={`text-center py-12 ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                <p>No recent health-related news available.</p>
                <p className="text-sm mt-2">
                  News is fetched from Press Information Bureau (PIB) RSS feed.
                </p>
              </div>
            ) : (
              news.map((item, idx) => (
                <div
                  key={idx}
                  className={`${
                    isDark ? "bg-gray-800" : "bg-white"
                  } rounded-lg shadow-lg p-6 hover:shadow-xl transition`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold flex-1">
                      {item.title}
                    </h3>
                    {item.pubDate && (
                      <span
                        className={`text-xs ${
                          isDark ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {new Date(item.pubDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p
                    className={`${
                      isDark ? "text-gray-300" : "text-gray-600"
                    } mb-3`}
                  >
                    {item.description.substring(0, 200)}...
                  </p>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm ${
                        isDark ? "text-gray-400" : "text-gray-500"
                      }`}
                    >
                      Source: {item.source}
                    </span>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                      >
                        Read More
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Content (authenticated users only)
const MainApp = () => {
  const [currentPage, setCurrentPage] = useState("home");

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage setCurrentPage={setCurrentPage} />;
      case "chat":
        return <ChatPage setCurrentPage={setCurrentPage} />;
      case "prakriti":
        return <PrakritiPage />;
      case "emergency":
        return <EmergencyPage setCurrentPage={setCurrentPage} />;
      case "yoga":
        return <YogaPage />;
      case "schemes":
        return <SchemesPage />;
      case "map":
        return <MapPage />;
      default:
        return <HomePage setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      {renderPage()}
    </div>
  );
};

// Main App Component with Authentication
function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AuthenticatedApp />
      </ThemeProvider>
    </AuthProvider>
  );
}

// Component that handles authentication state
const AuthenticatedApp = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl mb-4 shadow-lg">
            <Heart className="text-white animate-pulse" size={28} />
          </div>
          <p className="text-gray-600 text-lg">Loading VedaTech...</p>
        </motion.div>
      </div>
    );
  }

  return isAuthenticated ? <MainApp /> : <LoginPage />;
};

export default App;
