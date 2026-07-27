import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { CustomCursor } from "./components/common/CustomCursor";
import { Navbar } from "./components/common/Navbar";
import { Sidebar } from "./components/common/Sidebar";
import { RightSidebar } from "./components/common/RightSidebar";
import { LoginPage } from "./components/auth/LoginPage";
import { StoriesBar } from "./components/feed/StoriesBar";
import { PostCard } from "./components/feed/PostCard";
import { ExploreGrid } from "./components/explore/ExploreGrid";
import { ReelsView } from "./components/reels/ReelsView";
import { ChatMessenger } from "./components/chat/ChatMessenger";
import { ProfileView } from "./components/profile/ProfileView";
import { SettingsView } from "./components/settings/SettingsView";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { CreatePostModal } from "./components/modals/CreatePostModal";
import { NotificationDrawer } from "./components/modals/NotificationDrawer";
import { AiAssistantModal } from "./components/modals/AiAssistantModal";
import { EasterEggs } from "./components/easter/EasterEggs";
import { MOCK_POSTS } from "./data/mockData";
import { Post } from "./types";

const MainApp: React.FC = () => {
  const { isAuthenticated, token, user } = useAuth();
  const [currentTab, setCurrentTab] = useState("home");
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [targetUsername, setTargetUsername] = useState<string | undefined>(undefined);
  const [chatRecipientId, setChatRecipientId] = useState<string | undefined>(undefined);

  // Fetch backend posts
  const fetchPosts = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/posts", { headers });
      const data = await res.json();
      if (data.success && data.posts) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error("Error fetching backend posts:", err);
    }
  };

  // Fetch unread messages count
  const fetchUnreadMessages = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/messages/conversations", { headers });
      const data = await res.json();
      if (data.success && typeof data.totalUnreadCount === "number") {
        setUnreadMessagesCount(data.totalUnreadCount);
      }
    } catch (err) {
      console.error("Error fetching unread count:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchPosts();
      fetchUnreadMessages();

      const interval = setInterval(() => {
        fetchUnreadMessages();
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, token]);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) => [newPost, ...prev]);
    fetchPosts();
  };

  const handleNavigateToChat = (recipientId: string) => {
    setChatRecipientId(recipientId);
    setCurrentTab("messages");
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex flex-col relative font-sans">
      {/* Editorial Aesthetic Ambient Aurora Background Layers */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#4F46E5] opacity-20 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#E11D48] opacity-10 blur-[150px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[#7C3AED] opacity-5 blur-[180px] rounded-full pointer-events-none z-0"></div>

      <CustomCursor />

      {/* TOP STICKY NAVBAR */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          if (tab === "profile") setTargetUsername(undefined);
          setCurrentTab(tab);
        }}
        openNotifications={() => setIsNotificationsOpen(true)}
        openAiModal={() => setIsAiModalOpen(true)}
        unreadNotificationsCount={2}
        unreadMessagesCount={unreadMessagesCount}
      />

      {/* THREE-COLUMN LAYOUT */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto flex items-start justify-between">
        {/* LEFT SIDEBAR */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={(tab) => {
            if (tab === "profile") setTargetUsername(undefined);
            setCurrentTab(tab);
          }}
          openCreateModal={() => setIsCreateModalOpen(true)}
          unreadNotificationsCount={2}
          unreadMessagesCount={unreadMessagesCount}
        />

        {/* CENTER FEED & CONTENT AREA */}
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 pt-6 min-h-screen">
          {currentTab === "home" && (
            <div className="space-y-6">
              <StoriesBar />
              <div className="space-y-6">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onShare={(p) => {
                      if (navigator.share) {
                        navigator.share({
                          title: "Connectify Post",
                          text: p.caption,
                          url: window.location.href,
                        });
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {(currentTab === "explore" || currentTab === "trending") && <ExploreGrid />}
          {currentTab === "reels" && <ReelsView />}
          {currentTab === "messages" && <ChatMessenger initialRecipientId={chatRecipientId} />}
          {currentTab === "profile" && (
            <ProfileView targetUsername={targetUsername} onNavigateToChat={handleNavigateToChat} />
          )}
          {currentTab === "settings" && <SettingsView />}
          {currentTab === "admin" && <AdminDashboard />}
        </main>

        {/* RIGHT SIDEBAR */}
        <RightSidebar />
      </div>

      {/* MODALS & OVERLAYS */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onPostCreated={handlePostCreated}
      />

      <NotificationDrawer isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />

      <AiAssistantModal isOpen={isAiModalOpen} onClose={() => setIsAiModalOpen(false)} />

      <EasterEggs />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </AuthProvider>
  );
}
