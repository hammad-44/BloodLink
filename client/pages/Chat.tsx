// Enhanced Chat.tsx with proper error handling
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { rtdb, db } from "@/lib/firebase";
import { onValue, ref } from "firebase/database";
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  limit
} from "firebase/firestore";
import ChatPanel from "@/components/ChatPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  MessageCircle, 
  Users, 
  Search, 
  Heart,
  UserPlus,
  Trash2,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ChatIndex { 
  chatId: string; 
  peerUid: string; 
  peerName?: string; 
  lastMessage?: string; 
  lastMessageAt?: number;
  unreadCount?: number;
  lastSeen?: number;
}

interface User {
  uid: string;
  name: string;
  role: 'donor' | 'recipient';
  bloodType?: string;
  location?: string;
}

export default function ChatPage() {
  const { user, profile } = useAuth();
  const [chats, setChats] = useState<ChatIndex[]>([]);
  const [peer, setPeer] = useState<{ uid: string; name?: string } | null>(null);
  const [roles, setRoles] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'chats' | 'users'>('users');
  const [dbError, setDbError] = useState<string | null>(null);

  const mockPeers = useMemo(() => ([
    { uid: "u1", name: "Ali (A+, Lahore)", role: "donor", bloodType: "A+", location: "Lahore" }, 
    { uid: "u3", name: "Usman (O-, Lahore)", role: "recipient", bloodType: "O-", location: "Lahore" }
  ]), []);

  // Clear errors after 5 seconds
  useEffect(() => {
    if (dbError) {
      const timer = setTimeout(() => setDbError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [dbError]);

  // Load available users on component mount
  useEffect(() => {
    if (user && profile?.role) {
      discoverUsers();
    }
  }, [user, profile?.role]);

  // Load user's chats
  useEffect(() => {
    if (!user) return;
    
    if (!db) {
      const arr: ChatIndex[] = [
        { 
          chatId: `mock__${mockPeers[0].uid}`, 
          peerUid: mockPeers[0].uid, 
          peerName: mockPeers[0].name, 
          lastMessage: "Hi! I can donate this week.", 
          lastMessageAt: Date.now() - 1000 * 60,
          unreadCount: 1
        }
      ];
      setChats(arr);
      return;
    }

    // Listen to user's chat index in Firestore
    const userChatsRef = collection(db, `userChats`);
    
    try {
      const userChatsQuery = query(
        userChatsRef,
        where('userId', '==', user.uid),
        orderBy('lastMessageAt', 'desc')
      );
      
      const unsubscribe = onSnapshot(
        userChatsQuery,
        (snapshot) => {
          const chatList: ChatIndex[] = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            chatList.push({ 
              chatId: data.chatId,
              peerUid: data.peerUid,
              peerName: data.peerName,
              lastMessage: data.lastMessage,
              lastMessageAt: data.lastMessageAt,
              unreadCount: data.unreadCount || 0,
              lastSeen: data.lastSeen
            });
          });
          setChats(chatList);
          setDbError(null); // Clear error if successful
        },
        (error) => {
          console.error("Error listening to chats:", error);
          setDbError("Database permission error. Please check your Firebase rules.");
          
          // Handle permission errors gracefully
          if (error.code === 'permission-denied') {
            console.warn("Permission denied. Using fallback mode with mock data.");
            // Fallback to mock data if permissions are not set up
            const mockChats: ChatIndex[] = mockPeers
              .filter(peer => profile?.role && peer.role !== profile.role)
              .map(peer => ({
                chatId: `mock__${peer.uid}`,
                peerUid: peer.uid,
                peerName: peer.name,
                lastMessage: "Test message - configure Firebase security rules",
                lastMessageAt: Date.now() - 1000 * 60,
                unreadCount: 1
              }));
            setChats(mockChats);
          } else {
            setChats([]); // Fallback to empty array for other errors
          }
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error("Error setting up chat listener:", error);
      setDbError("Failed to load chats. Please check your connection.");
      // Fallback to mock data if query setup fails
      const mockChats: ChatIndex[] = mockPeers
        .filter(peer => profile?.role && peer.role !== profile.role)
        .map(peer => ({
          chatId: `mock__${peer.uid}`,
          peerUid: peer.uid,
          peerName: peer.name,
          lastMessage: "Configure Firebase security rules to enable real-time chat",
          lastMessageAt: Date.now() - 1000 * 60,
          unreadCount: 0
        }));
      setChats(mockChats);
    }
  }, [user?.uid, db, profile?.role]);

  // Load user roles for chat participants
  useEffect(() => {
    const loadRoles = async () => {
      if (!db || chats.length === 0) return;
      
      const roleMap: Record<string, string> = {};
      
      await Promise.all(
        chats.map(async (chat) => {
          if (roleMap[chat.peerUid]) return;
          
          try {
            const userDoc = await getDoc(doc(db, "users", chat.peerUid));
            if (userDoc.exists()) {
              roleMap[chat.peerUid] = userDoc.data().role;
            }
          } catch (error) {
            console.error("Error loading user role:", error);
          }
        })
      );
      
      setRoles(roleMap);
    };

    loadRoles();
  }, [chats, db]);

  // Discover users based on role filtering
  const discoverUsers = async () => {
    if (!db || !profile?.role) return;
    
    setLoading(true);
    try {
      // Find users with opposite role
      const targetRole = profile.role === 'donor' ? 'recipient' : 'donor';
      const usersRef = collection(db, 'users');
      const q = query(
        usersRef,
        where('role', '==', targetRole),
        limit(50) // Limit to avoid large queries
      );
      
      const snapshot = await getDocs(q);
      const users: User[] = [];
      
      snapshot.forEach((doc) => {
        if (doc.id !== user?.uid) { // Exclude current user
          users.push({
            uid: doc.id,
            ...doc.data()
          } as User);
        }
      });
      
      setAvailableUsers(users);
      setDbError(null); // Clear error if successful
    } catch (error) {
      console.error("Error discovering users:", error);
      setDbError("Failed to load users. Please check your Firebase rules.");
      
      // Fallback to mock users if permission error
      if ((error as any).code === 'permission-denied') {
        console.warn("Permission denied for user discovery. Using mock users.");
        const mockUsers = mockPeers
          .filter(peer => profile.role !== peer.role)
          .map(peer => ({
            uid: peer.uid,
            name: peer.name,
            role: peer.role as 'donor' | 'recipient',
            bloodType: peer.bloodType,
            location: peer.location
          }));
        setAvailableUsers(mockUsers);
      }
    } finally {
      setLoading(false);
    }
  };

  // Start a new chat with a user
  const startChat = async (targetUser: User) => {
    if (!user || !db) return;
    
    const chatId = [user.uid, targetUser.uid].sort().join("__");
    
    try {
      // Create chat index for current user
      await setDoc(doc(db, `userChats`, `${user.uid}_${chatId}`), {
        userId: user.uid,
        chatId,
        peerUid: targetUser.uid,
        peerName: targetUser.name,
        lastMessage: "",
        lastMessageAt: Date.now(),
        unreadCount: 0,
        lastSeen: Date.now()
      });

      // Create chat index for target user
      await setDoc(doc(db, `userChats`, `${targetUser.uid}_${chatId}`), {
        userId: targetUser.uid,
        chatId,
        peerUid: user.uid,
        peerName: profile?.name || "Unknown",
        lastMessage: "",
        lastMessageAt: Date.now(),
        unreadCount: 0
      });

      // Open the chat
      setPeer({ uid: targetUser.uid, name: targetUser.name });
      setActiveTab('chats'); // Switch to chats tab after starting chat
      setDbError(null); // Clear error if successful
    } catch (error) {
      console.error("Error starting chat:", error);
      setDbError("Failed to start chat. Please check your Firebase rules.");
    }
  };

  // Delete chat
  const deleteChat = async (chatId: string) => {
    if (!user || !db || !confirm("Are you sure you want to delete this chat?")) return;
    
    try {
      // Remove chat from user's index
      await deleteDoc(doc(db, `userChats`, `${user.uid}_${chatId}`));
      
      // If this was the selected chat, clear selection
      if (peer && chats.find(c => c.chatId === chatId)?.peerUid === peer.uid) {
        setPeer(null);
      }
      setDbError(null); // Clear error if successful
    } catch (error) {
      console.error("Error deleting chat:", error);
      setDbError("Failed to delete chat. Please check your Firebase rules.");
    }
  };

  if (!user) {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign in to Chat</h2>
            <p className="text-gray-600">Please login to access your messages and connect with donors.</p>
          </div>
        </div>
      </div>
    );
  }

  const canOpen = (peerUid: string) => {
    const peerRole = roles[peerUid];
    if (!profile?.role || !peerRole) return true;
    return profile.role !== peerRole; // Only allow chats with opposite roles
  };

  const filteredChats = chats.filter(chat => 
    chat.peerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = availableUsers.filter(targetUser =>
    targetUser.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    targetUser.bloodType?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    targetUser.location?.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  const totalUnreadCount = chats.reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
  const targetRoleDisplay = profile?.role === 'donor' ? 'Recipients' : 'Donors';

  return (
    <div className="container py-10 space-y-6">
      {/* Error Alert */}
      {dbError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Database Error</AlertTitle>
          <AlertDescription>
            {dbError} 
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-4"
              onClick={() => window.open("https://firebase.google.com/docs/database/security", "_blank")}
            >
              View Documentation
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center relative">
            <MessageCircle className="h-6 w-6 text-white" />
            {totalUnreadCount > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 py-0.5 min-w-[20px] h-5">
                {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
              </Badge>
            )}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Messages
            </h1>
            <p className="text-gray-600">Connect with {targetRoleDisplay.toLowerCase()} in real time</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            variant="outline"
            onClick={discoverUsers}
            disabled={loading}
            className="text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Sidebar - Users & Chats */}
        <div className="md:col-span-1 space-y-4">
          {/* Tab Navigation */}
          <div className="bg-gray-100 p-1 rounded-lg grid grid-cols-2 gap-1">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === 'users'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Heart className="h-4 w-4" />
                <span>{targetRoleDisplay}</span>
                <Badge variant="secondary" className="text-xs">
                  {availableUsers.length}
                </Badge>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('chats')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === 'chats'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <MessageCircle className="h-4 w-4" />
                <span>Chats</span>
                {totalUnreadCount > 0 && (
                  <Badge className="bg-red-500 text-white text-xs px-1.5 py-0.5">
                    {totalUnreadCount}
                  </Badge>
                )}
              </div>
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              className="pl-10" 
              placeholder={activeTab === 'users' ? `Search ${targetRoleDisplay.toLowerCase()}...` : "Search conversations..."}
              value={activeTab === 'users' ? userSearchQuery : searchQuery}
              onChange={(e) => activeTab === 'users' ? setUserSearchQuery(e.target.value) : setSearchQuery(e.target.value)}
            />
          </div>

          {/* Content Area */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {activeTab === 'users' ? (
              /* Available Users List */
              <>
                {loading ? (
                  <div className="text-center py-8 text-gray-500">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2" />
                    Loading {targetRoleDisplay.toLowerCase()}...
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <div className="text-gray-500 mb-2">No {targetRoleDisplay.toLowerCase()} found</div>
                    <Button variant="outline" size="sm" onClick={discoverUsers}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh List
                    </Button>
                  </div>
                ) : (
                  filteredUsers.map((targetUser) => (
                    <button
                      key={targetUser.uid}
                      onClick={() => startChat(targetUser)}
                      className="w-full p-4 bg-gradient-to-r from-white to-gray-50 rounded-xl border border-gray-200 hover:from-blue-50 hover:to-indigo-50 hover:border-blue-200 transition-all duration-200 transform hover:scale-[1.02] text-left group"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
                          targetUser.role === 'donor' 
                            ? 'bg-gradient-to-r from-red-500 to-pink-500' 
                            : 'bg-gradient-to-r from-green-500 to-emerald-500'
                        }`}>
                          {targetUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="font-semibold text-gray-900 truncate group-hover:text-blue-700">
                              {targetUser.name}
                            </div>
                            <UserPlus className="h-4 w-4 text-gray-400 group-hover:text-blue-500" />
                          </div>
                          <div className="flex items-center space-x-2">
                            {targetUser.bloodType && (
                              <Badge 
                                variant={targetUser.role === 'donor' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {targetUser.bloodType}
                              </Badge>
                            )}
                            <span className="text-xs text-gray-500 truncate">
                              {targetUser.location}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </>
            ) : (
              /* Chat History List */
              <>
                {filteredChats.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <div className="text-gray-500 mb-2">No conversations yet</div>
                    <p className="text-sm text-gray-400">Start chatting with {targetRoleDisplay.toLowerCase()} to see conversations here</p>
                  </div>
                ) : (
                  filteredChats.map((c) => (
                    <div key={c.chatId} className="relative group">
                      <button 
                        className={`w-full rounded-xl border p-4 text-left hover:bg-blue-50 transition-all disabled:opacity-50 ${
                          peer?.uid === c.peerUid ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100' : 'bg-white hover:shadow-md border-gray-200'
                        }`}
                        disabled={!canOpen(c.peerUid)} 
                        onClick={() => setPeer({ uid: c.peerUid, name: c.peerName })}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center relative">
                            <span className="text-white font-bold text-sm">
                              {(c.peerName || c.peerUid).charAt(0).toUpperCase()}
                            </span>
                            {(c.unreadCount || 0) > 0 && (
                              <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 py-0 min-w-[16px] h-4">
                                {c.unreadCount! > 9 ? '9+' : c.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <div className="font-semibold text-gray-900 truncate">{c.peerName || c.peerUid}</div>
                              {roles[c.peerUid] && (
                                <Badge variant={roles[c.peerUid] === 'donor' ? 'default' : 'secondary'} className="text-xs">
                                  {roles[c.peerUid]}
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 truncate">{c.lastMessage || "(no messages)"}</div>
                            {c.lastMessageAt && (
                              <div className="text-xs text-gray-400 mt-1">
                                {new Date(c.lastMessageAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                      
                      {/* Delete Chat Button */}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteChat(c.chatId);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>

        {/* Chat Panel */}
        <div className="md:col-span-2">
          {!peer ? (
            <div className="h-96 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center">
              <div className="text-center space-y-4">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto" />
                <div className="text-lg font-semibold text-gray-700">Start a conversation</div>
                <div className="text-sm text-gray-500">
                  Select a {profile?.role === 'donor' ? 'recipient' : 'donor'} from the left to start chatting
                </div>
              </div>
            </div>
          ) : (
            <ChatPanel 
              meUid={user.uid} 
              meName={profile?.name} 
              peerUid={peer.uid} 
              peerName={peer.name} 
            />
          )}
        </div>
      </div>
    </div>
  );
}