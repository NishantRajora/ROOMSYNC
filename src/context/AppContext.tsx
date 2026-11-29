import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  UserProfile,
  Listing,
  SafetyLocality,
  Review,
  Expense,
  RoommatePact,
  ChatMessage,
  VisitAlert,
  UserAccount,
  FinalizedRoommate,
} from '../types';
import { getConversationId } from '../utils/chatUtils';
import {
  CURRENT_USER,
  SAFETY_LOCALITIES,
} from '../data/seedData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export type NavigationTab =
  | 'discover'
  | 'matches'
  | 'safetymap'
  | 'analyzer'
  | 'pact'
  | 'bills'
  | 'reviews'
  | 'messages'
  | 'profile';

interface AppContextType {
  currentUser: UserProfile;
  isAuthenticated: boolean;
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  listingSearchQuery: string;
  setListingSearchQuery: (query: string) => void;
  updateCurrentUser: (updates: Partial<UserProfile>) => void;
  isProfileDiscoverable: boolean;
  setProfileDiscoverable: (enabled: boolean) => Promise<boolean>;

  // Multi-user authentication & profile registry
  registeredAccounts: UserAccount[];
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string; user?: UserProfile }>;
  register: (accountData: {
    fullName: string;
    email: string;
    password?: string;
    profileUpdates: Partial<UserProfile>;
  }) => Promise<{ success: boolean; message?: string; user?: UserProfile; requiresEmailConfirmation?: boolean }>;
  logout: () => Promise<void>;

  // Candidates & Matches
  candidates: UserProfile[];

  // Listings
  listings: Listing[];
  addListing: (listing: Listing) => Promise<boolean>;
  deleteListing: (listingId: string) => Promise<boolean>;
  selectedListing: Listing | null;
  setSelectedListing: (listing: Listing | null) => void;

  // Safety Localities
  localities: SafetyLocality[];
  selectedLocality: SafetyLocality | null;
  setSelectedLocality: (locality: SafetyLocality | null) => void;

  // Pacts
  pacts: RoommatePact[];
  addPact: (pact: RoommatePact) => Promise<boolean>;
  deletePact: (id: string) => void;
  signPact: (pactId: string, signerName: string, signatureText: string) => Promise<void>;

  // Expenses
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  clearExpensesByIds: (expenseIds: string[]) => void;
  toggleSettleExpense: (id: string) => void;

  // Reviews
  reviews: Review[];
  addReview: (review: Review) => void;

  // Messages & Chat
  messages: ChatMessage[];
  sendMessage: (recipientId: string, recipientName: string, text: string) => Promise<boolean>;
  isFloatingChatOpen: boolean;
  setIsFloatingChatOpen: (open: boolean) => void;
  activeChatRecipient: { id: string; name: string; avatarUrl?: string } | null;
  setActiveChatRecipient: (recipient: { id: string; name: string; avatarUrl?: string } | null) => void;
  openChatWith: (user: { id: string; name: string; avatarUrl?: string }) => void;
  closeFloatingChat: () => void;

  // Roommate Co-Living Request & Finalization
  finalizedRoommates: FinalizedRoommate[];
  hasFinalizedRoommates: boolean;
  isRoommateFinalized: (userId: string) => boolean;
  sendRoommateRequest: (recipientId: string, recipientName: string) => Promise<void>;
  respondRoommateRequest: (messageId: string, status: 'accepted' | 'declined') => Promise<void>;
  removeFinalizedRoommate: (roommateId: string) => void;

  // SOS Visit Alert
  activeVisitAlert: VisitAlert | null;
  startVisitAlert: (destination: string, durationMinutes: number, contactName: string, contactPhone: string) => void;
  cancelVisitAlert: () => void;
  triggerEmergencyAlert: () => void;

  // Notification Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;

  onboardingStep: number | null;
  setOnboardingStep: (step: number | null) => void;
}

const enumOrDefault = <T extends string>(
  value: unknown,
  allowedValues: readonly T[],
  fallback: T
): T => {
  if (typeof value !== 'string') return fallback;
  return allowedValues.find((allowedValue) => allowedValue === value) || fallback;
};

const publicProfileFromRow = (row: unknown): UserProfile | null => {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const record = row as Record<string, unknown>;
  if (typeof record.user_id !== 'string' || !record.user_id) return null;
  if (!record.profile || typeof record.profile !== 'object' || Array.isArray(record.profile)) return null;

  const profile = record.profile as Record<string, unknown>;
  const localities = Array.isArray(profile.preferredLocalities)
    ? profile.preferredLocalities.filter((locality): locality is string => typeof locality === 'string')
    : [];
  const numberOrDefault = (value: unknown, fallback: number) =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  const stringOrDefault = (value: unknown, fallback = '') =>
    typeof value === 'string' ? value : fallback;

  return {
    id: record.user_id,
    fullName: stringOrDefault(profile.fullName, 'RoomSync member'),
    email: '',
    userType: enumOrDefault(profile.userType, ['student', 'professional', 'freelancer', 'other'], 'other'),
    college: stringOrDefault(profile.college) || undefined,
    company: stringOrDefault(profile.company) || undefined,
    courseYear: stringOrDefault(profile.courseYear) || undefined,
    isStudentVerified: false,
    isProfessionalVerified: false,
    profileCompletion: 0,
    gender: enumOrDefault(profile.gender, ['male', 'female', 'non_binary', 'prefer_not_to_say'], 'prefer_not_to_say'),
    budgetMin: numberOrDefault(profile.budgetMin, 0),
    budgetMax: numberOrDefault(profile.budgetMax, 0),
    sleepSchedule: enumOrDefault(profile.sleepSchedule, ['early_bird', 'night_owl', 'flexible'], 'flexible'),
    cleanliness: enumOrDefault(profile.cleanliness, ['relaxed', 'moderate', 'neat_freak'], 'moderate'),
    socialHabits: enumOrDefault(profile.socialHabits, ['introvert', 'ambivert', 'extrovert'], 'ambivert'),
    foodPreference: enumOrDefault(profile.foodPreference, ['pure_veg', 'jain', 'eggetarian', 'non_veg', 'vegan'], 'pure_veg'),
    studyHabits: enumOrDefault(profile.studyHabits, ['deep_silence', 'ambient_music', 'group_study'], 'ambient_music'),
    preferredLocalities: localities,
    bio: stringOrDefault(profile.bio),
    avatarUrl: stringOrDefault(profile.avatarUrl),
    upiId: '',
    createdAt: stringOrDefault(record.updated_at, new Date().toISOString()),
  };
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [registeredAccounts, setRegisteredAccounts] = useState<UserAccount[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    ...CURRENT_USER,
    isStudentVerified: false,
    isProfessionalVerified: false,
  });

  const [activeTab, setActiveTab] = useState<NavigationTab>('discover');
  const [listingSearchQuery, setListingSearchQuery] = useState('');
  const [candidates, setCandidates] = useState<UserProfile[]>([]);
  const [isProfileDiscoverable, setIsProfileDiscoverable] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  const [localities] = useState<SafetyLocality[]>(SAFETY_LOCALITIES);
  const [selectedLocality, setSelectedLocality] = useState<SafetyLocality | null>(SAFETY_LOCALITIES[0]);

  const [pacts, setPacts] = useState<RoommatePact[]>([]);

  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [reviews, setReviews] = useState<Review[]>([]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [activeChatRecipient, setActiveChatRecipient] = useState<{ id: string; name: string; avatarUrl?: string } | null>(null);

  // Finalized co-living roommates
  const [finalizedRoommates, setFinalizedRoommates] = useState<FinalizedRoommate[]>([]);

  // Helper to derive & sync finalized roommates across devices from accepted messages & cloud table
  const deriveAndSyncRoommates = useCallback(
    (
      msgs: ChatMessage[],
      activeUser: UserProfile,
      cloudRoommates?: any[]
    ) => {
      if (!activeUser || !activeUser.id) return;

      setFinalizedRoommates((prev) => {
        const roommateMap = new Map<string, FinalizedRoommate>();
        // Keep this account's existing roommates, but never include the active user.
        prev.forEach((roommate) => {
          if (roommate.id !== activeUser.id) roommateMap.set(roommate.id, roommate);
        });

        // 1. Ingest from cloud roommates table if present
        if (cloudRoommates && Array.isArray(cloudRoommates)) {
          cloudRoommates.forEach((cr) => {
            const partnerId =
              cr.user1_id === activeUser.id
                ? cr.user2_id
                : cr.user2_id === activeUser.id
                ? cr.user1_id
                : null;
            if (partnerId && partnerId !== activeUser.id && !roommateMap.has(partnerId)) {
              const data = cr.data || {};
              const partnerName =
                cr.user1_id === activeUser.id
                  ? data.user2_name || 'Roommate'
                  : data.user1_name || 'Roommate';
              const cand = candidates.find((c) => c.id === partnerId);
              roommateMap.set(partnerId, {
                id: partnerId,
                name: cand?.fullName || partnerName,
                email: cand?.email,
                phone: cand?.phone,
                upi: cand?.upiId,
                avatarUrl: cand?.avatarUrl,
                collegeOrCompany: cand?.college || cand?.company || 'Roommate',
                finalizedAt: cr.created_at || new Date().toISOString(),
              });
            }
          });
        }

        // 2. Ingest from accepted roommate request messages
        msgs.forEach((m) => {
          if (
            m &&
            m.messageType === 'roommate_request' &&
            m.requestStatus === 'accepted' &&
            (m.senderId === activeUser.id || m.recipientId === activeUser.id)
          ) {
            const partnerId = m.senderId === activeUser.id ? m.recipientId : m.senderId;
            const partnerName =
              m.senderId === activeUser.id
                ? m.recipientName || 'Roommate'
                : m.senderName || 'Roommate';

            if (partnerId && partnerId !== activeUser.id && !roommateMap.has(partnerId)) {
              const cand = candidates.find((c) => c.id === partnerId);
              roommateMap.set(partnerId, {
                id: partnerId,
                name: cand?.fullName || partnerName,
                email: cand?.email,
                phone: cand?.phone,
                upi: cand?.upiId,
                avatarUrl: cand?.avatarUrl || (m.senderId === activeUser.id ? m.recipientAvatar : undefined),
                collegeOrCompany: cand?.college || cand?.company || 'Roommate',
                finalizedAt: m.timestamp || new Date().toISOString(),
              });
            }
          }
        });

        const updated = Array.from(roommateMap.values());
        return updated;
      });
    },
    [candidates]
  );

  const [activeVisitAlert, setActiveVisitAlert] = useState<VisitAlert | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [onboardingStep, setOnboardingStep] = useState<number | null>(null);

  useEffect(() => {
    localStorage.removeItem('roomsync_auth');
    localStorage.removeItem('roomsync_registered_accounts');
    localStorage.removeItem('roomsync_current_user');
    localStorage.removeItem('roomsync_current_user_id');
    localStorage.removeItem('roomsync_listings');
    localStorage.removeItem('roomsync_pacts');
    localStorage.removeItem('roomsync_expenses');
    localStorage.removeItem('roomsync_reviews');
    localStorage.removeItem('roomsync_messages');
    localStorage.removeItem('roomsync_finalized_roommates');
  }, []);

  // Listen to Supabase Auth state
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Check active session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle()
          .then(({ data: row }) => {
            if (row && row.profile) {
              const loaded = {
                ...(row.profile as UserProfile),
                id: row.id,
                isStudentVerified: false,
                isProfessionalVerified: false,
              };
              setMessages([]);
              setFinalizedRoommates([]);
              setIsProfileDiscoverable(Boolean(row.is_discoverable));
              setCurrentUser(loaded);
              setIsAuthenticated(true);
            }
          });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        try {
          const { data: row } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          if (row && row.profile) {
            const loaded = {
              ...(row.profile as UserProfile),
              id: row.id,
              isStudentVerified: false,
              isProfessionalVerified: false,
            };
            setMessages([]);
            setFinalizedRoommates([]);
            setIsProfileDiscoverable(Boolean(row.is_discoverable));
            setCurrentUser(loaded);
            setIsAuthenticated(true);
          }
        } catch (err) {
          console.warn('Could not read user profile from Supabase:', err);
        }
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setIsProfileDiscoverable(false);
        setCurrentUser({ ...CURRENT_USER, isStudentVerified: false, isProfessionalVerified: false });
        setRegisteredAccounts([]);
        setMessages([]);
        setFinalizedRoommates([]);
        setCandidates([]);
        setListings([]);
        setPacts([]);
        setExpenses([]);
        setReviews([]);
        setActiveChatRecipient(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch cloud data from Supabase on mount
  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated) return;

    const loadCloudData = async () => {
      try {
        const [profilesRes, listingsRes, messagesRes, publicProfilesRes] = await Promise.allSettled([
          supabase.from('profiles').select('*').eq('id', currentUser.id).maybeSingle(),
          supabase.from('listings').select('data'),
          supabase.from('messages').select('data'),
          supabase.from('public_profiles').select('user_id, profile, updated_at'),
        ]);

        for (const [label, result] of [
          ['profiles', profilesRes],
          ['listings', listingsRes],
          ['messages', messagesRes],
          ['discoverable profiles', publicProfilesRes],
        ] as const) {
          if (result.status === 'rejected') {
            console.error(`Could not load ${label}:`, result.reason);
          } else if (result.value.error) {
            console.error(`Could not load ${label}:`, result.value.error.message);
          }
        }

        if (profilesRes.status === 'fulfilled' && profilesRes.value.data?.profile) {
          const row = profilesRes.value.data;
          setIsProfileDiscoverable(Boolean(row.is_discoverable));
          const profile = {
            ...row.profile,
            id: row.id,
            isStudentVerified: false,
            isProfessionalVerified: false,
          } as UserProfile;
          setRegisteredAccounts([{
            id: row.id,
            email: row.email || profile.email,
            profile,
            createdAt: profile.createdAt || row.updated_at || new Date().toISOString(),
          }]);
        }

        if (publicProfilesRes.status === 'fulfilled' && publicProfilesRes.value.data) {
          const discoverableProfiles = publicProfilesRes.value.data
            .map((row: unknown) => publicProfileFromRow(row))
            .filter((profile): profile is UserProfile => Boolean(profile))
            .filter((profile) => profile.id !== currentUser.id);
          setCandidates(discoverableProfiles);
        } else {
          setCandidates([]);
        }

        if (listingsRes.status === 'fulfilled' && listingsRes.value.data && listingsRes.value.data.length > 0) {
          const dummyIds = new Set(['list_001', 'list_002', 'list_003', 'list_004']);
          const cloudListings = listingsRes.value.data
            .map((r: any) => r.data as Listing)
            .filter((l: Listing) => l && l.id && !dummyIds.has(l.id));
          setListings((prev) => {
            const ids = new Set(cloudListings.map((l) => l.id));
            return [...cloudListings, ...prev.filter((l) => !ids.has(l.id))];
          });
        }

        const cloudRoommates: never[] = [];

        if (messagesRes.status === 'fulfilled' && messagesRes.value.data && messagesRes.value.data.length > 0) {
          const cloudMessages = messagesRes.value.data
            .map((r: any) => r.data as ChatMessage)
            .filter((m: any) => m && m.id !== 'msg_1' && m.id !== 'msg_2');
          setMessages((prev) => {
            const ids = new Set(cloudMessages.map((m) => m.id));
            const merged = [...cloudMessages, ...prev.filter((m) => !ids.has(m.id))].filter(
              (m) => m && m.id !== 'msg_1' && m.id !== 'msg_2'
            );
            deriveAndSyncRoommates(merged, currentUser, cloudRoommates);
            return merged;
          });
        } else {
          deriveAndSyncRoommates([], currentUser, cloudRoommates);
        }
      } catch (err) {
        console.warn('Supabase cloud data sync note:', err);
      }
    };

    loadCloudData();
  }, [currentUser, deriveAndSyncRoommates, isAuthenticated]);

  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated) return;

    const refreshDirectory = async () => {
      try {
        const { data, error } = await supabase
          .from('public_profiles')
          .select('user_id, profile, updated_at');
        if (error) throw error;

        const discoverableProfiles = (data || [])
          .map((row: unknown) => publicProfileFromRow(row))
          .filter((profile): profile is UserProfile => Boolean(profile))
          .filter((profile) => profile.id !== currentUser.id);
        setCandidates(discoverableProfiles);
      } catch (error) {
        console.error('Could not refresh discoverable profiles:', error);
      }
    };

    const channel = supabase
      .channel(`roomsync_public_profiles_${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'public_profiles' },
        () => {
          void refreshDirectory();
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error(`Public profile realtime subscription failed: ${status}`);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser.id, isAuthenticated]);

  // Supabase Realtime synchronization for messages
  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated) return;

    const channel = supabase
      .channel('roomsync_messages_live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        (payload: any) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const rowData = payload.new?.data as ChatMessage;
            if (rowData && rowData.id && rowData.id !== 'msg_1' && rowData.id !== 'msg_2') {
              setMessages((prev) => {
                const existingIndex = prev.findIndex((m) => m.id === rowData.id);
                const updated = existingIndex === -1
                  ? [...prev, rowData]
                  : prev.map((message, index) => index === existingIndex ? rowData : message);
                deriveAndSyncRoommates(updated, currentUser);
                return updated;
              });
            }
          } else if (payload.eventType === 'DELETE') {
            const delId = payload.old?.id;
            if (delId) {
              setMessages((prev) => {
                const updated = prev.filter((m) => m.id !== delId);
                return updated;
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, deriveAndSyncRoommates, isAuthenticated]);

  // Realtime is optional in Supabase projects, so refresh when the app returns to the foreground.
  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated) return;

    const refreshMessages = () => syncLatestMessages();
    const interval = window.setInterval(refreshMessages, 30000);
    window.addEventListener('focus', refreshMessages);
    document.addEventListener('visibilitychange', refreshMessages);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshMessages);
      document.removeEventListener('visibilitychange', refreshMessages);
    };
  }, [isAuthenticated, currentUser.id]);

  const syncLatestMessages = async () => {
    if (!isSupabaseConfigured || !isAuthenticated) return;
    try {
      const messagesResult = await supabase.from('messages').select('data');
      if (messagesResult.error) throw messagesResult.error;

      const cloudMessages = (messagesResult.data || [])
        .map((row) => row.data as ChatMessage)
        .filter((message) => message?.id && message.id !== 'msg_1' && message.id !== 'msg_2');
      setMessages(cloudMessages);
      deriveAndSyncRoommates(cloudMessages, currentUser);
    } catch (error) {
      console.error('Unable to refresh authorized messages:', error);
    }
  };

  // Synchronize finalized roommates whenever currentUser or messages change
  useEffect(() => {
    if (currentUser && currentUser.id && messages.length > 0) {
      deriveAndSyncRoommates(messages, currentUser);
    }
  }, [currentUser, messages, deriveAndSyncRoommates]);

  const login = async (
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string; user?: UserProfile }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password?.trim() || '';
    if (!isSupabaseConfigured) {
      return { success: false, message: 'Account access is temporarily unavailable. Please try again later.' };
    }
    if (!cleanEmail || !cleanPassword) {
      return { success: false, message: 'Enter your email address and password.' };
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });
      if (authError || !authData.user) {
        return {
          success: false,
          message: authError?.message.toLowerCase().includes('email not confirmed')
            ? 'Confirm your email address before signing in.'
            : 'Email or password is incorrect.',
        };
      }

      const { data: profileRow, error: profileError } = await supabase
        .from('profiles')
        .select('profile, is_discoverable')
        .eq('id', authData.user.id)
        .maybeSingle();
      if (profileError) throw profileError;

      const profile = profileRow?.profile
        ? {
            ...(profileRow.profile as UserProfile),
            id: authData.user.id,
            email: cleanEmail,
            isStudentVerified: false,
            isProfessionalVerified: false,
          }
        : {
            ...(authData.user.user_metadata?.profile as Partial<UserProfile> | undefined),
            id: authData.user.id,
            email: cleanEmail,
            fullName: authData.user.user_metadata?.full_name || cleanEmail.split('@')[0],
            userType: 'other' as const,
            gender: 'prefer_not_to_say' as const,
            isStudentVerified: false,
            isProfessionalVerified: false,
            profileCompletion: 80,
            budgetMin: 8000,
            budgetMax: 20000,
            sleepSchedule: 'early_bird' as const,
            cleanliness: 'moderate' as const,
            socialHabits: 'ambivert' as const,
            foodPreference: 'pure_veg' as const,
            studyHabits: 'ambient_music' as const,
            preferredLocalities: ['Sector 23'],
            bio: '',
            avatarUrl: '',
            upiId: '',
            createdAt: new Date().toISOString(),
          };

      if (!profileRow) {
        const { error: saveError } = await supabase.from('profiles').upsert({
          id: authData.user.id,
          email: cleanEmail,
          full_name: profile.fullName,
          profile,
        });
        if (saveError) throw saveError;
      }

      setCurrentUser(profile as UserProfile);
      setIsProfileDiscoverable(Boolean(profileRow?.is_discoverable));
      setIsAuthenticated(true);
      showToast(`Welcome back, ${profile.fullName}!`);
      return { success: true, user: profile as UserProfile };
    } catch (error) {
      console.error('Unable to complete sign-in:', error);
      return { success: false, message: 'Sign-in could not be completed. Please try again.' };
    }
  };

  const legacyLogin = async (
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string; user?: UserProfile }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password?.trim() || '';

    if (!cleanEmail) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    // 1. First check our local registered accounts cache
    const localAcc = registeredAccounts.find(
      (a) => a.email.toLowerCase() === cleanEmail
    );

    if (localAcc) {
      let authenticatedUserId = localAcc.id;
      if (isSupabaseConfigured) {
        if (!cleanPassword) {
          return { success: false, message: 'Password is required when Supabase Auth is enabled.' };
        }

        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (authErr || !authData.user) {
          const message = authErr?.message.toLowerCase() || '';
          if (message.includes('email not confirmed')) {
            return {
              success: false,
              message: 'Please confirm this email address in Supabase Auth before logging in.',
            };
          }
          return {
            success: false,
            message: 'This account is not registered in Supabase Auth, or the password is incorrect.',
          };
        }

        authenticatedUserId = authData.user.id;
      }

      // Check if Supabase has a newer profile
      let latestProfile = localAcc.profile;
      if (isSupabaseConfigured) {
        try {
          const { data: row } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authenticatedUserId)
            .maybeSingle();
          if (row?.profile) {
            latestProfile = row.profile as UserProfile;
          }
        } catch (e) {
          console.warn('Supabase fetch on login:', e);
        }
        latestProfile = { ...latestProfile, id: authenticatedUserId, email: cleanEmail };
      }

      setCurrentUser(latestProfile);
      setIsAuthenticated(true);
      syncLatestMessages();

      showToast(`Welcome back, ${latestProfile.fullName}!`);
      return { success: true, user: latestProfile };
    }

    // 2. Check Supabase Authentication (for cross-device cloud logins)
    if (isSupabaseConfigured && cleanPassword && cleanPassword.length >= 6) {
      try {
        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (authErr) {
          console.warn('Supabase signIn error:', authErr.message);
          if (authErr.message.toLowerCase().includes('email not confirmed')) {
            return {
              success: false,
              message: 'Please check your inbox and confirm your email address, or disable email confirmation in your Supabase Auth dashboard.',
            };
          }
          if (authErr.message.toLowerCase().includes('invalid login credentials')) {
            return {
              success: false,
              message: 'Incorrect email or password. Please verify and try again.',
            };
          }
          return {
            success: false,
            message: authErr.message,
          };
        }

        if (authData.user) {
          const uid = authData.user.id;
          let profileToLoad: UserProfile | null = null;

          try {
            const { data: profileRow } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', uid)
              .maybeSingle();

            if (profileRow?.profile) {
              profileToLoad = profileRow.profile as UserProfile;
            }
          } catch (dbErr) {
            console.warn('Could not load user from Supabase profiles table:', dbErr);
          }

          if (!profileToLoad && authData.user.user_metadata?.profile) {
            profileToLoad = {
              ...(authData.user.user_metadata.profile as UserProfile),
              id: uid,
              email: cleanEmail,
              isStudentVerified: false,
              isProfessionalVerified: false,
            };
          }

          if (!profileToLoad) {
            showToast('Your account profile could not be loaded. Contact support before trying again.');
            return { success: false, message: 'Your account profile could not be loaded.' };
          }

          setCurrentUser(profileToLoad);
          setIsAuthenticated(true);

          // Save to registeredAccounts
          setRegisteredAccounts((prev) => {
            const filtered = prev.filter((a) => a.email.toLowerCase() !== cleanEmail);
            const updated = [
              {
                id: profileToLoad!.id,
                email: cleanEmail,
                profile: profileToLoad!,
                createdAt: profileToLoad!.createdAt || new Date().toISOString(),
                lastLoginAt: new Date().toISOString(),
              },
              ...filtered,
            ];
            return updated;
          });
          syncLatestMessages();

          showToast(`Welcome back, ${profileToLoad.fullName}!`);
          return { success: true, user: profileToLoad };
        }
      } catch (authErr: any) {
        console.warn('Supabase auth error:', authErr);
      }
    }

    return {
      success: false,
      message: `No account registered with "${email}". Please verify your email address or click Sign Up to create an account.`,
    };
  };

  const register = async (accountData: {
    fullName: string;
    email: string;
    password?: string;
    profileUpdates: Partial<UserProfile>;
  }): Promise<{ success: boolean; message?: string; user?: UserProfile; requiresEmailConfirmation?: boolean }> => {
    const cleanEmail = accountData.email.trim().toLowerCase();
    const cleanPassword = accountData.password?.trim() || '';
    if (!isSupabaseConfigured) {
      return { success: false, message: 'Account creation is temporarily unavailable. Please try again later.' };
    }
    if (!cleanEmail || !cleanPassword || cleanPassword.length < 8) {
      return { success: false, message: 'Enter a valid email address and a password with at least 8 characters.' };
    }

    const profile: UserProfile = {
      ...accountData.profileUpdates,
      id: '',
      fullName: accountData.fullName.trim(),
      email: cleanEmail,
      gender: accountData.profileUpdates.gender || 'prefer_not_to_say',
      isStudentVerified: false,
      isProfessionalVerified: false,
      profileCompletion: 80,
      budgetMin: accountData.profileUpdates.budgetMin || 8000,
      budgetMax: accountData.profileUpdates.budgetMax || 20000,
      sleepSchedule: accountData.profileUpdates.sleepSchedule || 'early_bird',
      cleanliness: accountData.profileUpdates.cleanliness || 'moderate',
      socialHabits: accountData.profileUpdates.socialHabits || 'ambivert',
      foodPreference: accountData.profileUpdates.foodPreference || 'pure_veg',
      studyHabits: accountData.profileUpdates.studyHabits || 'ambient_music',
      preferredLocalities: accountData.profileUpdates.preferredLocalities || ['Sector 23'],
      bio: accountData.profileUpdates.bio || '',
      avatarUrl: accountData.profileUpdates.avatarUrl || '',
      upiId: accountData.profileUpdates.upiId || '',
      createdAt: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: cleanPassword,
        options: { data: { full_name: profile.fullName, profile } },
      });
      if (error || !data.user) {
        return { success: false, message: error?.message || 'Account creation failed.' };
      }
      if (!data.session) {
        return {
          success: true,
          message: 'Check your email to confirm your account, then sign in.',
          requiresEmailConfirmation: true,
        };
      }

      profile.id = data.user.id;
      const { error: saveError } = await supabase.from('profiles').upsert({
        id: profile.id,
        email: cleanEmail,
        full_name: profile.fullName,
        profile,
      });
      if (saveError) throw saveError;

      setCurrentUser(profile);
      setIsProfileDiscoverable(false);
      setIsAuthenticated(true);
      showToast('Account created successfully.');
      return { success: true, user: profile };
    } catch (error) {
      console.error('Unable to complete account creation:', error);
      return { success: false, message: 'Account creation could not be completed. Please try again.' };
    }
  };

  const legacyRegister = async (accountData: {
    fullName: string;
    email: string;
    password?: string;
    profileUpdates: Partial<UserProfile>;
  }): Promise<{ success: boolean; message?: string; user?: UserProfile }> => {
    const cleanEmail = accountData.email.trim().toLowerCase();
    const cleanPassword = accountData.password?.trim() || '';
    let uid: string = crypto.randomUUID();

    // Verify account does not already exist locally
    const existing = registeredAccounts.find(
      (a) => a.email.toLowerCase() === cleanEmail
    );
    if (existing) {
      return {
        success: false,
        message: 'An account with this email already exists. Please log in with your password.',
      };
    }

    const newProfile: UserProfile = {
      id: uid,
      fullName: accountData.fullName.trim(),
      email: cleanEmail,
      userType: accountData.profileUpdates.userType || 'professional',
      gender: 'prefer_not_to_say',
      budgetMin: accountData.profileUpdates.budgetMin || 8000,
      budgetMax: accountData.profileUpdates.budgetMax || 18000,
      sleepSchedule: accountData.profileUpdates.sleepSchedule || 'early_bird',
      cleanliness: accountData.profileUpdates.cleanliness || 'moderate',
      socialHabits: accountData.profileUpdates.socialHabits || 'ambivert',
      foodPreference: accountData.profileUpdates.foodPreference || 'pure_veg',
      studyHabits: accountData.profileUpdates.studyHabits || 'ambient_music',
      preferredLocalities: accountData.profileUpdates.preferredLocalities || ['Sector 23', 'DLF Phase 3'],
      bio: accountData.profileUpdates.bio || `Hi, I am ${accountData.fullName.trim()}! Looking for a compatible flatmate with great energy and mutual respect.`,
      avatarUrl: accountData.profileUpdates.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=80',
      upiId: `${accountData.fullName.trim().toLowerCase().replace(/[^a-z0-9]/g, '')}@upi`,
      phone: '+91 98765 43210',
      isStudentVerified: Boolean(accountData.profileUpdates.isStudentVerified),
      isProfessionalVerified: Boolean(accountData.profileUpdates.isProfessionalVerified),
      profileCompletion: 100,
      createdAt: new Date().toISOString(),
      ...accountData.profileUpdates,
    };

    // 1. Create in Supabase Auth with complete profile in user metadata
    if (isSupabaseConfigured && cleanPassword && cleanPassword.length >= 6) {
      try {
        const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: {
            data: {
              full_name: accountData.fullName.trim(),
              profile: newProfile,
            },
          },
        });

        if (signUpErr) {
          console.warn('Supabase signUp note:', signUpErr.message);
          if (signUpErr.message.toLowerCase().includes('already registered')) {
            // Try sign in to recover existing user
            const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
              email: cleanEmail,
              password: cleanPassword,
            });
            if (signInData.user) {
              uid = signInData.user.id;
              newProfile.id = uid;
              await supabase.auth.updateUser({
                data: {
                  full_name: accountData.fullName.trim(),
                  profile: newProfile,
                },
              });
            } else {
              return {
                success: false,
                message: 'An account with this email already exists in Supabase. Please switch to the Log In tab.',
              };
            }
          } else {
            return {
              success: false,
              message: signUpErr.message,
            };
          }
        } else if (signUpData.user) {
          uid = signUpData.user.id;
          newProfile.id = uid;
        }
      } catch (err: any) {
        console.error('Supabase registration error:', err);
        return {
          success: false,
          message: err?.message || 'Error connecting to Supabase Auth.',
        };
      }
    }

    // 2. Persist to Supabase profiles table if available
    if (isSupabaseConfigured) {
      try {
        const { error: upsertErr } = await supabase.from('profiles').upsert({
          id: uid,
          email: cleanEmail,
          full_name: accountData.fullName.trim(),
          profile: newProfile,
          updated_at: new Date().toISOString(),
        });

        if (upsertErr) {
          console.warn('Note: profiles table write skipped/pending:', upsertErr.message);
          // Don't block registration since profile is safely saved in Supabase Auth user_metadata and local storage
        }
      } catch (dbErr: any) {
        console.warn('Supabase database table note:', dbErr);
      }
    }

    const newAccount: UserAccount = {
      id: uid,
      email: cleanEmail,
      profile: newProfile,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    // Update registered accounts list
    setRegisteredAccounts((prev) => {
      const filtered = prev.filter((a) => a.email.toLowerCase() !== cleanEmail);
      const updated = [newAccount, ...filtered];
      return updated;
    });

    setCurrentUser(newProfile);
    setIsProfileDiscoverable(false);
    setIsAuthenticated(true);
    setCandidates([]);
    setActiveChatRecipient(null);

    return { success: true, user: newProfile };
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Sign-out failed:', error);
        showToast('Could not sign out. Please try again.');
        return;
      }
    }
    setIsAuthenticated(false);
    setIsProfileDiscoverable(false);
    setCurrentUser({ ...CURRENT_USER, isStudentVerified: false, isProfessionalVerified: false });
    setRegisteredAccounts([]);
    setMessages([]);
    setFinalizedRoommates([]);
    setCandidates([]);
    setListings([]);
    setPacts([]);
    setExpenses([]);
    setReviews([]);
    setActiveChatRecipient(null);
    showToast('Logged out successfully');
  };

  const legacyLogout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Supabase signOut error:', err);
      }
    }
    setIsAuthenticated(false);
    setIsProfileDiscoverable(false);
    localStorage.removeItem('roomsync_current_user_id');
    localStorage.removeItem('roomsync_current_user');
    setCurrentUser(CURRENT_USER);
    setActiveChatRecipient(null);
    showToast('Logged out successfully');
  };

  // SOS visit countdown timer
  useEffect(() => {
    if (!activeVisitAlert || activeVisitAlert.status !== 'active') return;

    const interval = setInterval(() => {
      setActiveVisitAlert((prev) => {
        if (!prev || prev.status !== 'active') return prev;
        if (prev.remainingSeconds <= 1) {
          return { ...prev, remainingSeconds: 0, status: 'alert_triggered' };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeVisitAlert]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  const updateCurrentUser = async (updates: Partial<UserProfile>) => {
    if (!isAuthenticated || !isSupabaseConfigured || !currentUser.id) {
      showToast('Sign in before updating your profile.');
      return;
    }
    const updated = {
      ...currentUser,
      ...updates,
      isStudentVerified: false,
      isProfessionalVerified: false,
    };
    // Recalculate profile completion
    let filledFields = 0;
    const totalChecks = 10;
    if (updated.fullName) filledFields++;
    if (updated.email) filledFields++;
    if (updated.budgetMin && updated.budgetMax) filledFields++;
    if (updated.sleepSchedule) filledFields++;
    if (updated.cleanliness) filledFields++;
    if (updated.socialHabits) filledFields++;
    if (updated.foodPreference) filledFields++;
    if (updated.studyHabits) filledFields++;
    if (updated.preferredLocalities && updated.preferredLocalities.length > 0) filledFields++;
    if (updated.bio) filledFields++;

    updated.profileCompletion = Math.min(100, Math.round((filledFields / totalChecks) * 100));

    try {
      const { error } = await supabase.from('profiles').upsert({
        id: updated.id,
        email: updated.email,
        full_name: updated.fullName,
        profile: updated,
        is_discoverable: isProfileDiscoverable,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    } catch (err) {
      console.error('Profile update failed:', err);
      showToast('Profile changes could not be saved. Please try again.');
      return;
    }

    setCurrentUser(updated);
    setRegisteredAccounts((prev) => prev.map((account) =>
      account.id === updated.id ? { ...account, profile: updated } : account
    ));
    showToast('Profile updated successfully');
  };

  const setProfileDiscoverable = async (enabled: boolean): Promise<boolean> => {
    if (!isAuthenticated || !isSupabaseConfigured || !currentUser.id) {
      showToast('Sign in with a connected account before changing discovery visibility.');
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ is_discoverable: enabled, updated_at: new Date().toISOString() })
        .eq('id', currentUser.id)
        .select('is_discoverable')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('The profile was not updated.');

      setIsProfileDiscoverable(Boolean(data.is_discoverable));
      showToast(enabled
        ? 'Your profile is now visible to signed-in RoomSync members.'
        : 'Your profile is private and no longer appears in discovery.');
      return true;
    } catch (error) {
      console.error('Could not update profile discovery visibility:', error);
      showToast('Discovery setting could not be saved. Check the Supabase schema setup and try again.');
      return false;
    }
  };

  const addListing = async (listing: Listing): Promise<boolean> => {
    if (!isAuthenticated || !isSupabaseConfigured || listing.ownerId !== currentUser.id) {
      showToast('Sign in with a configured account to publish a listing.');
      return false;
    }
    try {
      const { error } = await supabase.from('listings').insert({
        id: listing.id,
        owner_id: currentUser.id,
        data: listing,
      });
      if (error) throw error;
    } catch (error) {
      console.error('Listing publish failed:', error);
      showToast('Listing could not be published. Please try again.');
      return false;
    }
    setListings((prev) => [listing, ...prev]);
    showToast('Listing published. Its owner and property have not been independently verified.');
    return true;
  };

  const deleteListing = async (listingId: string): Promise<boolean> => {
    const listing = listings.find((item) => item.id === listingId);
    if (!isAuthenticated || !isSupabaseConfigured || !listing || listing.ownerId !== currentUser.id) {
      showToast('You can only remove listings you posted.');
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('listings')
        .delete()
        .eq('id', listingId)
        .eq('owner_id', currentUser.id)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('No owned listing row was deleted.');
    } catch (error) {
      console.error('Listing removal failed:', error);
      showToast('Listing could not be removed. Please try again.');
      return false;
    }
    setListings((prev) => prev.filter((item) => item.id !== listingId));
    showToast('Listing removed successfully.');
    return true;
  };

  const addPact = async (_pact: RoommatePact): Promise<boolean> => {
    showToast('Shared pacts are paused until participant-level access controls are deployed.');
    return false;
  };

  const signPact = async (pactId: string, signerName: string, signatureText: string) => {
    void pactId;
    void signerName;
    void signatureText;
    showToast('Pact signing is paused until server-side participant verification is deployed.');
  };

  const deletePact = (id: string) => {
    void id;
    showToast('Shared pacts are paused until participant-level access controls are deployed.');
  };

  const addExpense = (expense: Expense) => {
    void expense;
    showToast('Shared expenses are paused until household membership permissions are deployed.');
  };

  const deleteExpense = (id: string) => {
    void id;
    showToast('Shared expenses are paused until household membership permissions are deployed.');
  };

  const clearExpensesByIds = (expenseIds: string[]) => {
    if (expenseIds.length === 0) return;

    showToast('Shared expenses are paused until household membership permissions are deployed.');
  };

  const toggleSettleExpense = (id: string) => {
    void id;
    showToast('Shared expenses are paused until household membership permissions are deployed.');
  };

  const addReview = (review: Review) => {
    void review;
    showToast('Reviews are paused until author verification and moderation controls are deployed.');
  };

  const sendMessage = async (recipientId: string, recipientName: string, text: string): Promise<boolean> => {
    if (!isAuthenticated || !isSupabaseConfigured || !recipientId || recipientId === currentUser.id || !text.trim()) {
      showToast('Sign in and select a valid conversation before sending a message.');
      return false;
    }
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const convId = [currentUser.id, recipientId].sort().join('_');
    const newMsg: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: convId,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      recipientId: recipientId,
      recipientName: recipientName,
      text: text.trim(),
      timestamp: now,
      isSelf: true,
    };

    try {
      const { error } = await supabase.from('messages').insert({ id: newMsg.id, data: newMsg });
      if (error) throw error;
    } catch (err) {
      console.error('Message send failed:', err);
      showToast('Message could not be sent. Please try again.');
      return false;
    }
    setMessages((prev) => [...prev, newMsg]);
    return true;
  };

  const openChatWith = (user: { id: string; name: string; avatarUrl?: string }) => {
    setActiveChatRecipient(user);
    setIsFloatingChatOpen(false);
    setActiveTab('messages');
  };

  const closeFloatingChat = () => {
    setIsFloatingChatOpen(false);
  };

  // ==================== ROOMMATE CO-LIVING REQUESTS ====================
  const isRoommateFinalized = (userId: string) => {
    return finalizedRoommates.some((r) => r.id === userId);
  };

  const hasFinalizedRoommates = finalizedRoommates.length > 0;

  const sendRoommateRequest = async (recipientId: string, recipientName: string) => {
    if (!isAuthenticated || !isSupabaseConfigured || !recipientId || recipientId === currentUser.id) {
      showToast('Sign in to send a roommate request.');
      return;
    }

    if (finalizedRoommates.some((r) => r.id === recipientId)) {
      showToast(`You and ${recipientName} are already confirmed flatmates!`);
      return;
    }

    // 1. Check if recipient already sent an incoming pending request to currentUser
    const incomingPending = messages.find(
      (m) =>
        m.messageType === 'roommate_request' &&
        m.requestStatus === 'pending' &&
        m.senderId === recipientId &&
        m.recipientId === currentUser.id
    );

    if (incomingPending) {
      showToast(`${recipientName} already sent you a request. Respond to it in Messages.`);
      return;
    }

    // 2. Check if currentUser already has an outgoing pending request to recipient
    const existingOutgoing = messages.find(
      (m) =>
        m.messageType === 'roommate_request' &&
        m.requestStatus === 'pending' &&
        m.senderId === currentUser.id &&
        m.recipientId === recipientId
    );

    if (existingOutgoing) {
      showToast('A roommate request is already pending between you two!');
      return;
    }

    const convId = getConversationId(currentUser.id, recipientId);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const reqMsg: ChatMessage = {
      id: `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      conversationId: convId,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      recipientId,
      recipientName,
      recipientAvatar: currentUser.avatarUrl,
      text: 'Would you like to confirm plans to become roommates?',
      timestamp: now,
      isSelf: true,
      messageType: 'roommate_request',
      requestStatus: 'pending',
      requestId: `req_${Date.now()}`,
    };

    try {
      const { error } = await supabase.from('messages').insert({ id: reqMsg.id, data: reqMsg });
      if (error) throw error;
    } catch (err) {
      console.error('Roommate request send failed:', err);
      showToast('Roommate request could not be sent. Please try again.');
      return;
    }

    setMessages((prev) => [...prev, reqMsg]);
    showToast(`Roommate request sent to ${recipientName}!`);
  };

  const respondRoommateRequest = async (messageId: string, status: 'accepted' | 'declined') => {
    let targetMsg: ChatMessage | undefined;
    let partnerId: string | undefined;
    let partnerName: string | undefined;

    const currentList = [...messages];
    const found = currentList.find((m) => m.id === messageId);
    if (
      !isAuthenticated ||
      !found ||
      found.messageType !== 'roommate_request' ||
      found.requestStatus !== 'pending' ||
      found.senderId === currentUser.id ||
      found.recipientId !== currentUser.id
    ) {
      showToast('Only the recipient can respond to a pending roommate request.');
      return;
    }

    partnerId = found.senderId;
    partnerName = found.senderName;
    targetMsg = { ...found, requestStatus: status };

    try {
      const { data, error } = await supabase
        .from('messages')
        .update({ data: targetMsg })
        .eq('id', targetMsg.id)
        .eq('data->>requestStatus', 'pending')
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('No pending request was updated.');
    } catch (err) {
      console.error('Roommate request response failed:', err);
      showToast('Your response could not be saved. Please try again.');
      return;
    }

    setMessages((prev) => prev.map((message) => message.id === messageId ? targetMsg! : message));

    if (status === 'accepted') {
      const pId = partnerId || (targetMsg ? (targetMsg.senderId === currentUser.id ? targetMsg.recipientId : targetMsg.senderId) : undefined);
      const pName = partnerName || (targetMsg ? (targetMsg.senderId === currentUser.id ? (targetMsg.recipientName || 'Roommate') : targetMsg.senderName) : 'Roommate');

      if (pId) {
        const cand = candidates.find((c) => c.id === pId);
        const newRoommate: FinalizedRoommate = {
          id: pId,
          name: cand?.fullName || pName,
          email: cand?.email,
          phone: cand?.phone,
          upi: cand?.upiId,
          avatarUrl: cand?.avatarUrl,
          collegeOrCompany: cand?.college || cand?.company || 'Roommate',
          finalizedAt: new Date().toISOString(),
        };

        setFinalizedRoommates((prev) => {
          if (prev.some((r) => r.id === pId)) return prev;
          const updated = [...prev, newRoommate];
          return updated;
        });

        showToast(`Roommate request accepted with ${pName}. Shared pacts and expenses remain unavailable.`);
      }
    } else if (status === 'declined') {
      showToast('Roommate request declined.');
    }
  };

  const removeFinalizedRoommate = (roommateId: string) => {
    void roommateId;
    showToast('Roommate confirmations cannot be removed from this screen.');
  };

  const startVisitAlert = (
    destination: string,
    durationMinutes: number,
    contactName: string,
    contactPhone: string
  ) => {
    const alert: VisitAlert = {
      id: `sos_${Date.now()}`,
      destination,
      durationMinutes,
      remainingSeconds: durationMinutes * 60,
      emergencyContactName: contactName,
      emergencyContactPhone: contactPhone,
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'active',
    };
    setActiveVisitAlert(alert);
    showToast(`Property visit check-in activated for ${durationMinutes} mins`);
  };

  const cancelVisitAlert = () => {
    setActiveVisitAlert(null);
    showToast("Visit ended safely! Check-in cleared.");
  };

  const triggerEmergencyAlert = () => {
    if (activeVisitAlert) {
      setActiveVisitAlert({
        ...activeVisitAlert,
        remainingSeconds: 0,
        status: 'alert_triggered',
      });
      showToast('Missed check-in alert shown in the app. No contact was notified.');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        activeTab,
        setActiveTab,
        listingSearchQuery,
        setListingSearchQuery,
        updateCurrentUser,
        isProfileDiscoverable,
        setProfileDiscoverable,
        registeredAccounts,
        login,
        register,
        logout,
        candidates,
        listings,
        addListing,
        deleteListing,
        selectedListing,
        setSelectedListing,
        localities,
        selectedLocality,
        setSelectedLocality,
        pacts,
        addPact,
        deletePact,
        signPact,
        expenses,
        addExpense,
        deleteExpense,
        clearExpensesByIds,
        toggleSettleExpense,
        reviews,
        addReview,
        messages,
        sendMessage,
        isFloatingChatOpen,
        setIsFloatingChatOpen,
        activeChatRecipient,
        setActiveChatRecipient,
        openChatWith,
        closeFloatingChat,
        finalizedRoommates,
        hasFinalizedRoommates,
        isRoommateFinalized,
        sendRoommateRequest,
        respondRoommateRequest,
        removeFinalizedRoommate,
        activeVisitAlert,
        startVisitAlert,
        cancelVisitAlert,
        triggerEmergencyAlert,
        toastMessage,
        showToast,
        onboardingStep,
        setOnboardingStep,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
