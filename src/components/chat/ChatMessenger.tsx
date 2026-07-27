import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Image as ImageIcon,
  Search,
  Check,
  CheckCheck,
  Sparkles,
  Trash2,
  Smile,
  Pin,
  VolumeX,
  Archive,
  MoreVertical,
  Reply,
  X,
  Lock,
  UserPlus,
  Paperclip,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface ChatParticipant {
  id: string;
  name: string;
  username: string;
  avatar: string;
  verified?: boolean;
  online?: boolean;
}

interface ThreadItem {
  id: string;
  participant: ChatParticipant;
  lastMessage: {
    id?: string;
    text: string;
    timestamp: string;
    isSender: boolean;
    status?: "sent" | "delivered" | "seen";
  };
  unreadCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
  canMessage?: boolean;
  permissionReason?: string;
}

interface ReactionItem {
  emoji: string;
  userId: string;
}

interface ReplyToItem {
  id: string;
  text: string;
  senderName: string;
}

interface MessageItem {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  status?: "sent" | "delivered" | "seen";
  reactions?: ReactionItem[];
  mediaUrl?: string;
  mediaType?: "image" | "video" | "voice" | "document";
  replyTo?: ReplyToItem;
}

const EMOJI_OPTIONS = ["❤️", "🔥", "😂", "😮", "😢", "👍", "👏", "🙏"];

export const ChatMessenger: React.FC<{ initialRecipientId?: string }> = ({ initialRecipientId }) => {
  const { token, user: currentUser } = useAuth();

  const [conversations, setConversations] = useState<ThreadItem[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<ChatParticipant | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [canMessageCurrent, setCanMessageCurrent] = useState(true);
  const [permissionReason, setPermissionReason] = useState<string | undefined>(undefined);

  const [inputMessage, setInputMessage] = useState("");
  const [mediaUrlInput, setMediaUrlInput] = useState<string | null>(null);
  const [replyToMsg, setReplyToMsg] = useState<ReplyToItem | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);
  const [activeOptionsMsgId, setActiveOptionsMsgId] = useState<string | null>(null);
  const [showThreadMenu, setShowThreadMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOtherTyping]);

  // Load All Conversation Threads
  const fetchConversations = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/messages/conversations", { headers });
      const data = await res.json();
      if (data.success) {
        setConversations(data.conversations || []);

        // Auto-select initial recipient or first conversation
        if (!selectedRecipient) {
          if (initialRecipientId) {
            const found = data.conversations.find((c: ThreadItem) => c.participant.id === initialRecipientId);
            if (found) {
              setSelectedRecipient(found.participant);
            }
          } else if (data.conversations.length > 0) {
            setSelectedRecipient(data.conversations[0].participant);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    }
  };

  // Load Messages for Selected Conversation
  const fetchThreadMessages = async (recipientId: string) => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/messages/${recipientId}`, { headers });
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages || []);
        setIsOtherTyping(data.isTyping || false);
        setCanMessageCurrent(data.canMessage !== false);
        setPermissionReason(data.permissionReason);
      }
    } catch (err) {
      console.error("Error fetching thread messages:", err);
    }
  };

  // Initial & Poll
  useEffect(() => {
    fetchConversations();
  }, [token]);

  useEffect(() => {
    if (selectedRecipient) {
      fetchThreadMessages(selectedRecipient.id);
      const interval = setInterval(() => {
        fetchThreadMessages(selectedRecipient.id);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [selectedRecipient, token]);

  // Handle Input Typing Indicator
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputMessage(e.target.value);

    if (!selectedRecipient || !token) return;

    // Send typing signal to backend
    fetch("/api/messages/typing", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ recipientId: selectedRecipient.id, isTyping: true }),
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      fetch("/api/messages/typing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ recipientId: selectedRecipient.id, isTyping: false }),
      });
    }, 3000);
  };

  // Send Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputMessage.trim() && !mediaUrlInput) || !selectedRecipient || !canMessageCurrent) return;

    const textToSend = inputMessage.trim();
    const mediaToSend = mediaUrlInput;
    const replyContext = replyToMsg;

    setInputMessage("");
    setMediaUrlInput(null);
    setReplyToMsg(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/messages", {
        method: "POST",
        headers,
        body: JSON.stringify({
          recipientId: selectedRecipient.id,
          text: textToSend,
          mediaUrl: mediaToSend,
          mediaType: mediaToSend ? "image" : undefined,
          replyTo: replyContext,
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchThreadMessages(selectedRecipient.id);
        fetchConversations();
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  // Reaction Toggle
  const handleToggleReaction = async (msgId: string, emoji: string) => {
    setActiveReactionMsgId(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/messages/msg/${msgId}/react`, {
        method: "POST",
        headers,
        body: JSON.stringify({ emoji }),
      });
      const data = await res.json();
      if (data.success && selectedRecipient) {
        fetchThreadMessages(selectedRecipient.id);
      }
    } catch (err) {
      console.error("Error toggling reaction:", err);
    }
  };

  // Delete Message (For Me / Unsend)
  const handleDeleteMessage = async (msgId: string, forEveryone: boolean) => {
    setActiveOptionsMsgId(null);
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/messages/msg/${msgId}?forEveryone=${forEveryone}`, {
        method: "DELETE",
        headers,
      });
      const data = await res.json();
      if (data.success && selectedRecipient) {
        fetchThreadMessages(selectedRecipient.id);
        fetchConversations();
      }
    } catch (err) {
      console.error("Error deleting message:", err);
    }
  };

  // Delete Entire Thread
  const handleDeleteConversation = async () => {
    if (!selectedRecipient) return;
    if (!window.confirm(`Delete conversation with @${selectedRecipient.username}?`)) return;

    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/messages/thread/${selectedRecipient.id}`, { method: "DELETE", headers });
      setSelectedRecipient(null);
      fetchConversations();
    } catch (err) {
      console.error("Error deleting conversation:", err);
    }
  };

  // Toggle Pin / Mute
  const handleToggleSetting = async (key: "isPinned" | "isMuted" | "isArchived", value: boolean) => {
    if (!selectedRecipient) return;
    setShowThreadMenu(false);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/messages/thread/${selectedRecipient.id}/settings`, {
        method: "POST",
        headers,
        body: JSON.stringify({ [key]: value }),
      });
      fetchConversations();
    } catch (err) {
      console.error("Error updating conversation settings:", err);
    }
  };

  const myUserId = currentUser?.id || "u_1";

  const filteredConversations = conversations.filter(
    (c) =>
      c.participant.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full h-[85vh] max-h-[850px] glass-panel rounded-3xl border border-white/15 overflow-hidden shadow-2xl flex flex-col md:flex-row">
      {/* INBOX THREAD LIST (LEFT PANEL) */}
      <div className="w-full md:w-80 border-r border-white/10 flex flex-col bg-[#0b0c11]/80 shrink-0">
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-extrabold text-lg text-white">Direct Messages</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-bold border border-pink-500/30">
              Instagram DM
            </span>
          </div>

          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats & usernames..."
              className="w-full glass-input pl-9 pr-3 py-2 rounded-xl text-xs text-white placeholder-white/40"
            />
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1">
          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-white/40 text-xs">No active conversations found.</div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = selectedRecipient?.id === conv.participant.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedRecipient(conv.participant)}
                  className={`p-3 rounded-2xl cursor-pointer transition-all flex items-center gap-3 relative ${
                    isSelected
                      ? "bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 shadow-md"
                      : "hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={conv.participant.avatar}
                      alt={conv.participant.username}
                      className="w-11 h-11 rounded-full object-cover border border-white/15"
                    />
                    {conv.participant.online && (
                      <div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0b0c11] absolute bottom-0 right-0" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="font-bold text-xs text-white truncate flex items-center gap-1">
                        {conv.participant.name}
                        {conv.isPinned && <Pin className="w-3 h-3 text-pink-400 fill-pink-400" />}
                      </p>
                      <span className="text-[10px] text-white/40 shrink-0">{conv.lastMessage.timestamp}</span>
                    </div>

                    <p className="text-[11px] text-white/60 truncate leading-snug">
                      {conv.lastMessage.isSender ? "You: " : ""}
                      {conv.lastMessage.text}
                    </p>
                  </div>

                  {conv.unreadCount > 0 && (
                    <div className="w-5 h-5 rounded-full bg-pink-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0 shadow-md animate-pulse">
                      {conv.unreadCount}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* CHAT THREAD WINDOW (RIGHT PANEL) */}
      {selectedRecipient ? (
        <div className="flex-1 flex flex-col h-full bg-[#0d0e15] relative">
          {/* HEADER */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#0b0c11]/90 backdrop-blur-md z-10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={selectedRecipient.avatar}
                  alt={selectedRecipient.username}
                  className="w-10 h-10 rounded-full object-cover border border-white/20"
                />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-black absolute bottom-0 right-0" />
              </div>

              <div className="min-w-0">
                <h3 className="font-heading font-bold text-sm text-white flex items-center gap-1.5 truncate">
                  {selectedRecipient.name}
                  {selectedRecipient.verified && <Sparkles className="w-3.5 h-3.5 text-pink-400" />}
                </h3>
                <p className="text-[11px] text-pink-300">
                  {isOtherTyping ? "typing..." : `@${selectedRecipient.username}`}
                </p>
              </div>
            </div>

            {/* THREAD OPTIONS */}
            <div className="relative">
              <button
                onClick={() => setShowThreadMenu(!showThreadMenu)}
                className="p-2 rounded-xl glass-card hover:bg-white/10 text-white/80 hover:text-white cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showThreadMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-[#12131d] border border-white/15 rounded-2xl shadow-2xl py-2 z-50 text-xs">
                  <button
                    onClick={() => handleToggleSetting("isPinned", true)}
                    className="w-full px-4 py-2 text-left hover:bg-white/10 text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Pin className="w-3.5 h-3.5 text-pink-400" /> Pin Chat
                  </button>
                  <button
                    onClick={() => handleToggleSetting("isMuted", true)}
                    className="w-full px-4 py-2 text-left hover:bg-white/10 text-white flex items-center gap-2 cursor-pointer"
                  >
                    <VolumeX className="w-3.5 h-3.5 text-amber-400" /> Mute Notifications
                  </button>
                  <button
                    onClick={handleDeleteConversation}
                    className="w-full px-4 py-2 text-left hover:bg-rose-500/20 text-rose-300 flex items-center gap-2 cursor-pointer border-t border-white/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Conversation
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* MESSAGES SCROLL AREA */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
            {messages.map((msg) => {
              const isSender = msg.senderId === myUserId;
              const isReactionActive = activeReactionMsgId === msg.id;
              const isOptionsActive = activeOptionsMsgId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isSender ? "items-end" : "items-start"} relative group`}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setActiveOptionsMsgId(msg.id);
                  }}
                >
                  {/* REPLY CONTEXT BANNER IF PRESENT */}
                  {msg.replyTo && (
                    <div
                      className={`text-[10px] px-3 py-1 rounded-t-xl mb-0.5 max-w-[75%] border-l-2 border-pink-400 bg-white/5 text-white/70 italic truncate`}
                    >
                      <span className="font-bold text-pink-300 mr-1">{msg.replyTo.senderName}:</span>
                      {msg.replyTo.text}
                    </div>
                  )}

                  <div className="flex items-center gap-2 max-w-[75%]">
                    {/* BUBBLE */}
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-lg relative break-words ${
                        isSender
                          ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-br-xs"
                          : "bg-[#181926] text-white border border-white/10 rounded-bl-xs"
                      }`}
                    >
                      {/* MEDIA ATTACHMENT */}
                      {msg.mediaUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-white/20 max-h-56">
                          <img src={msg.mediaUrl} alt="Attachment" className="w-full h-full object-cover" />
                        </div>
                      )}

                      {/* TEXT CONTENT */}
                      <p>{msg.text}</p>

                      {/* TIMESTAMP & STATUS */}
                      <div className="flex items-center justify-end gap-1 text-[9px] text-white/60 mt-1">
                        <span>{msg.timestamp}</span>
                        {isSender &&
                          (msg.status === "seen" ? (
                            <CheckCheck className="w-3 h-3 text-cyan-300" />
                          ) : (
                            <Check className="w-3 h-3 text-white/60" />
                          ))}
                      </div>

                      {/* EMOJI BADGE DISPLAY BELOW BUBBLE */}
                      {msg.reactions && msg.reactions.length > 0 && (
                        <div
                          className={`absolute -bottom-2.5 ${
                            isSender ? "left-2" : "right-2"
                          } bg-[#12131d] border border-white/20 px-2 py-0.5 rounded-full flex items-center gap-1 text-[10px] shadow-xl z-10`}
                        >
                          {Array.from(new Set(msg.reactions.map((r) => r.emoji))).map((emoji) => (
                            <span key={emoji}>{emoji}</span>
                          ))}
                          <span className="text-white/60 font-bold text-[9px]">{msg.reactions.length}</span>
                        </div>
                      )}
                    </div>

                    {/* ACTION HOVER TRIGGER (REACT & REPLY) */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      <button
                        onClick={() => setActiveReactionMsgId(isReactionActive ? null : msg.id)}
                        className="p-1 rounded-full hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
                        title="React"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          setReplyToMsg({
                            id: msg.id,
                            text: msg.text,
                            senderName: isSender ? "You" : selectedRecipient.name,
                          })
                        }
                        className="p-1 rounded-full hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
                        title="Reply"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* EMOJI REACTION PICKER POPOVER */}
                  {isReactionActive && (
                    <div className="absolute -top-10 z-50 bg-[#12131d] border border-white/20 rounded-full px-3 py-1.5 flex items-center gap-2 shadow-2xl animate-in zoom-in-95">
                      {EMOJI_OPTIONS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleToggleReaction(msg.id, emoji)}
                          className="hover:scale-125 transition-transform text-sm cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* OPTIONS MENU POPOVER */}
                  {isOptionsActive && (
                    <div className="absolute top-0 z-50 bg-[#12131d] border border-white/20 rounded-2xl p-2 text-xs shadow-2xl space-y-1">
                      <button
                        onClick={() => handleDeleteMessage(msg.id, false)}
                        className="w-full px-3 py-1 text-left text-white/80 hover:bg-white/10 rounded-xl cursor-pointer"
                      >
                        Delete for me
                      </button>
                      {isSender && (
                        <button
                          onClick={() => handleDeleteMessage(msg.id, true)}
                          className="w-full px-3 py-1 text-left text-rose-300 hover:bg-rose-500/20 rounded-xl cursor-pointer"
                        >
                          Unsend for everyone
                        </button>
                      )}
                      <button
                        onClick={() => setActiveOptionsMsgId(null)}
                        className="w-full text-center text-[10px] text-white/40 pt-1"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* REAL-TIME TYPING BUBBLE */}
            {isOtherTyping && (
              <div className="flex items-center gap-2">
                <div className="p-3 rounded-2xl bg-[#181926] border border-white/10 text-pink-400 font-bold animate-pulse text-xs flex items-center gap-1">
                  <span>{selectedRecipient.name} is typing</span>
                  <span className="animate-bounce">.</span>
                  <span className="animate-bounce delay-100">.</span>
                  <span className="animate-bounce delay-200">.</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ATTACHMENT PREVIEW IF ANY */}
          {mediaUrlInput && (
            <div className="px-4 py-2 border-t border-white/10 bg-white/5 flex items-center justify-between text-xs text-white">
              <span className="flex items-center gap-2 text-pink-300">
                <ImageIcon className="w-4 h-4" /> Image attached
              </span>
              <button onClick={() => setMediaUrlInput(null)} className="text-white/60 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* REPLY TO PREVIEW IF ANY */}
          {replyToMsg && (
            <div className="px-4 py-2 border-t border-white/10 bg-white/5 flex items-center justify-between text-xs text-white">
              <span className="truncate">
                Replying to <span className="font-bold text-pink-300">{replyToMsg.senderName}</span>: "{replyToMsg.text}"
              </span>
              <button onClick={() => setReplyToMsg(null)} className="text-white/60 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* FIXED INPUT BAR */}
          {!canMessageCurrent ? (
            <div className="p-4 border-t border-white/10 bg-rose-950/20 text-center space-y-1">
              <p className="text-xs font-bold text-rose-300 flex items-center justify-center gap-1.5">
                <Lock className="w-4 h-4" /> Messaging Restricted
              </p>
              <p className="text-[11px] text-white/60 max-w-md mx-auto">
                {permissionReason || "You can't message this account based on their privacy settings."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="p-3 sm:p-4 border-t border-white/10 bg-[#0b0c11] flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const url = prompt("Enter image or gif URL to share:");
                  if (url) setMediaUrlInput(url);
                }}
                className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                title="Attach Media"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={inputMessage}
                onChange={handleInputChange}
                placeholder={`Message @${selectedRecipient.username}...`}
                className="flex-1 glass-input px-4 py-2.5 rounded-2xl text-xs text-white placeholder-white/40 border border-white/10 focus:border-pink-500/50"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim() && !mediaUrlInput}
                className="p-2.5 rounded-2xl btn-insta text-white shadow-lg disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-white/40 space-y-3">
          <Sparkles className="w-12 h-12 text-pink-400 opacity-60 animate-bounce" />
          <h3 className="font-heading font-bold text-base text-white">Your Instagram Messages</h3>
          <p className="text-xs max-w-xs">Send private photos, videos, and real-time messages to your friends.</p>
        </div>
      )}
    </div>
  );
};
