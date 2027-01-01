import { create } from 'zustand';

export interface LanguageOption {
  code: string;
  name: string;
  native: string;
  rtl?: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'zh-CN', name: 'Simplified Chinese', native: '简体中文' },
  { code: 'zh-TW', name: 'Traditional Chinese', native: '繁體中文' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'ar', name: 'Arabic', native: 'العربية', rtl: true },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
];

const en: Record<string, string> = {
  'common.loading': 'Loading…', 'common.retry': 'Try again', 'common.cancel': 'Cancel', 'common.save': 'Save',
  'common.saving': 'Saving…', 'common.delete': 'Delete', 'common.remove': 'Remove', 'common.close': 'Close',
  'common.back': 'Back', 'common.next': 'Next', 'common.done': 'Done', 'common.confirm': 'Confirm',
  'common.send': 'Send', 'common.edit': 'Edit', 'common.search': 'Search', 'common.copy': 'Copy',
  'common.copied': 'Copied', 'common.more': 'More', 'common.leave': 'Leave', 'common.error': 'Something went wrong',
  'common.online': 'Online', 'common.offline': 'Offline', 'common.members': 'Members', 'common.admin': 'Admin',
  'common.owner': 'Owner', 'common.you': 'You', 'common.optional': 'Optional', 'common.create': 'Create',
  'common.join': 'Join', 'common.start': 'Start', 'common.invite': 'Invite', 'common.report': 'Report',
  'common.block': 'Block', 'common.unblock': 'Unblock', 'common.add': 'Add', 'common.accept': 'Accept',
  'common.reject': 'Decline', 'common.pending': 'Pending', 'common.added': 'Added', 'common.viewAll': 'View all',
  'common.saved': 'Saved', 'common.uploading': 'Uploading…', 'common.unknown': 'Unknown', 'common.now': 'Now',
  'common.regenerate': 'Shuffle', 'common.all': 'All', 'common.new': 'New', 'common.someone': 'Someone',

  'nav.home': 'Home', 'nav.chats': 'Chats', 'nav.games': 'Games', 'nav.friends': 'Friends', 'nav.profile': 'Profile',

  'brand.tagline': '风不止，爱不止', 'brand.meaning': 'The wind never stops, and neither does love.',
  'brand.sharedE': 'Kaze + eternal. One shared “e” holds both words together.',

  'auth.welcomeTitle': 'Closer conversations. Better moments.',
  'auth.welcomeBody': 'A calm place for the people you love. Chat, share little moments, and play together — across any distance.',
  'auth.getStarted': 'Begin your story', 'auth.haveAccountLogin': 'I already have an account',
  'auth.feature1Title': 'Near, even far away', 'auth.feature1Body': 'Messages, voice notes and media arrive in real time, wherever the wind takes you.',
  'auth.feature2Title': 'Circles that feel like home', 'auth.feature2Body': 'Small groups for your favorite people, with polls, announcements and shared moments.',
  'auth.feature3Title': 'Play, talk, remember', 'auth.feature3Body': 'Conversation starters, word games and live multiplayer rooms for two or more.',
  'auth.onboardingNext': 'Continue', 'auth.onboardingSkip': 'Skip',
  'auth.loginTitle': 'Welcome back', 'auth.loginSubtitle': 'Your people are here.',
  'auth.email': 'Email', 'auth.password': 'Password', 'auth.username': 'Username', 'auth.displayName': 'Display name',
  'auth.signIn': 'Sign in', 'auth.signUp': 'Create account', 'auth.signOut': 'Sign out',
  'auth.noAccount': 'New to Kazeternal?', 'auth.haveAccount': 'Already have an account?',
  'auth.forgot': 'Forgot password?', 'auth.resetTitle': 'Reset your password',
  'auth.resetSubtitle': 'Enter your email and we will send a secure reset link.',
  'auth.resetSent': 'Reset link sent. Check your inbox and follow the link.', 'auth.sendReset': 'Send reset link',
  'auth.signUpTitle': 'Make a little space for love', 'auth.signUpSubtitle': 'Your story starts with a name.',
  'auth.usernameHint': '3–20 lowercase letters, numbers or underscores.', 'auth.passwordHint': 'At least 8 characters.',
  'auth.verifyTitle': 'Check your inbox', 'auth.verifyBody': 'We sent a verification link to {email}. Open it to finish creating your account. The link can open on this device to return to Kazeternal.',
  'auth.resend': 'Resend email', 'auth.resendSent': 'A new verification email is on its way.', 'auth.backToLogin': 'Back to sign in',
  'auth.newPassword': 'New password', 'auth.updatePassword': 'Update password', 'auth.passwordUpdated': 'Your password has been updated.',
  'auth.invalidReset': 'This reset link is invalid or has expired.', 'auth.continue': 'Continue',
  'auth.authCallback': 'Verifying your link…', 'auth.authCallbackError': 'This link could not be verified. Request a new one and try again.',
  'auth.emailNotVerified': 'Please verify your email before signing in.', 'auth.or': 'or', 'auth.privacyNote': 'By continuing, you agree to keep Kazeternal kind and respectful for everyone.',

  'onboarding.step': 'Step {current} of 3', 'onboarding.welcome': 'A little space for the two of you',
  'onboarding.nameTitle': 'What should we call you?', 'onboarding.nameBody': 'This is the name the two of you will see.',
  'onboarding.nameHint': 'You can change it later in your profile.', 'onboarding.namePlaceholder': 'Your name',
  'onboarding.avatarTitle': 'Pick a little picture', 'onboarding.avatarBody': 'A photo, a sky, anything that feels like you.',
  'onboarding.avatarUpload': 'Choose a photo', 'onboarding.avatarOptional': 'Optional — you can change it any time.',
  'onboarding.dateTitle': 'When did your story begin?', 'onboarding.dateBody': 'Your anniversary date. We will keep it close.',
  'onboarding.dateLabel': 'Anniversary date', 'onboarding.dateHint': 'Choose the day that belongs to you two.',
  'onboarding.invalidDate': 'Choose a valid date that is not in the future.', 'onboarding.finish': 'Open our space',
  'onboarding.saved': 'Welcome home.',

  'home.morning': 'Good morning', 'home.afternoon': 'Good afternoon', 'home.evening': 'Good evening',
  'home.subtitle': 'The wind carries something good today.', 'home.quickNewChat': 'New chat', 'home.quickPlay': 'Play a game',
  'home.quickFindFriends': 'Find friends', 'home.recentChats': 'Recent conversations', 'home.noChats': 'No conversations yet',
  'home.noChatsBody': 'Find a friend or start a circle. Your conversations will gather here.', 'home.startChat': 'Start a chat',
  'home.continuePlaying': 'Continue playing', 'home.suggestedGames': 'Made for this moment', 'home.friendActivity': 'Around your circle',
  'home.noActivity': 'No friends online right now. Send a note and let them know you are thinking of them.',
  'home.starterTitle': 'A question to open the door', 'home.friendsOnline': '{count} friends online', 'home.groups': 'Your circles',
  'home.noGroups': 'No circles yet', 'home.newCircle': 'New circle', 'home.becauseQuiet': 'Quiet hours are on. Notifications will rest until {time}.',
  'home.friendFallback': 'friend',
  'home.daysTogether': 'days together', 'home.togetherSince': 'Together since {date}',
  'home.milestoneNext': 'Next milestone', 'home.milestone100': '100 days together', 'home.milestone500': '500 days together',
  'home.milestoneYear': '1 year together', 'home.milestoneYears': '{count} years together',
  'home.milestoneDaysLeft': '{count} days left', 'home.milestoneOneDayLeft': '1 day left', 'home.milestoneToday': 'Today',
  'home.setAnniversaryTitle': 'When did your story begin?',
  'home.setAnniversaryPrompt': 'Add your anniversary date to see how many days you have shared.',
  'home.setAnniversaryAction': 'Set anniversary date', 'home.dailyTitle': 'A line for today',

  'chats.title': 'Chats', 'chats.search': 'Search conversations', 'chats.all': 'All', 'chats.unread': 'Unread',
  'chats.circles': 'Circles', 'chats.archived': 'Archived', 'chats.empty': 'Quiet for now',
  'chats.emptyBody': 'Start a conversation with a friend or gather your people in a circle.', 'chats.newChat': 'New chat',
  'chats.newCircle': 'New circle', 'chats.circleName': 'Circle name', 'chats.circleNamePlaceholder': 'Weekend people',
  'chats.circleDesc': 'Description', 'chats.circleDescPlaceholder': 'What is this circle for?',
  'chats.createCircle': 'Create circle', 'chats.chooseMembers': 'Choose friends',
  'chats.startDirect': 'Start a chat', 'chats.newChatTitle': 'Someone to talk to', 'chats.searchPeople': 'Search by name or @username',
  'chats.noPeople': 'No one found', 'chats.messagePlaceholder': 'Write something kind…', 'chats.editing': 'Editing message',
  'chats.replyingTo': 'Replying to {name}', 'chats.pin': 'Pin', 'chats.unpin': 'Unpin', 'chats.reply': 'Reply',
  'chats.editMessage': 'Edit', 'chats.deleteMessage': 'Delete', 'chats.deleteConfirm': 'Delete this message for everyone?',
  'chats.translate': 'Translate', 'chats.showOriginal': 'Show original', 'chats.showTranslation': 'Show translation',
  'chats.translatedLabel': 'Translated · {lang}', 'chats.translating': 'Translating…',
  'chats.translationUnavailable': 'Translation is not available right now.', 'chats.pinnedMessages': 'Pinned messages',
  'chats.typing': '{name} is typing…', 'chats.typingMany': 'Several people are typing…', 'chats.recording': 'Recording…',
  'chats.photo': 'Photo', 'chats.video': 'Video', 'chats.file': 'File', 'chats.voice': 'Voice note',
  'chats.sticker': 'Stickers', 'chats.gif': 'GIF', 'chats.emoji': 'Emoji', 'chats.poll': 'Poll',
  'chats.recordVoice': 'Record a voice note', 'chats.stopRecording': 'Tap to send', 'chats.cancelRecording': 'Cancel recording',
  'chats.noMessages': 'Say hello. This is the start of something good.', 'chats.noResults': 'No messages found',
  'chats.searchMessages': 'Search in conversation', 'chats.circleInfo': 'Circle details', 'chats.groupSettings': 'Circle settings',
  'chats.inviteCode': 'Invite code', 'chats.createInvite': 'Create invite code', 'chats.inviteCopied': 'Invite code copied. It works for 7 days.',
  'chats.joinCircle': 'Join a circle', 'chats.enterCode': 'Enter invite code', 'chats.addMembers': 'Add friends',
  'chats.leaveCircle': 'Leave circle', 'chats.leaveConfirm': 'Leave this circle?', 'chats.makeAdmin': 'Make admin',
  'chats.removeMember': 'Remove from circle', 'chats.announcement': 'Announcement', 'chats.setAnnouncement': 'Set a pinned announcement',
  'chats.saveAnnouncement': 'Save announcement', 'chats.pollQuestion': 'Ask your circle something', 'chats.pollOptions': 'Add option',
  'chats.createPoll': 'Post poll', 'chats.votes': '{count} votes', 'chats.vote': 'Vote', 'chats.pollHint': 'Add 2–6 choices',
  'chats.messageMenu': 'Message options', 'chats.sending': 'Sending…', 'chats.sent': 'Sent', 'chats.delivered': 'Delivered',
  'chats.read': 'Read', 'chats.edited': 'edited', 'chats.deleted': 'This message was deleted',
  'chats.unsupported': 'This attachment is not available here.', 'chats.download': 'Download', 'chats.stickerPicker': 'Stickers',
  'chats.archivedNotice': 'Showing archived conversations', 'chats.muted': 'Muted', 'chats.unmute': 'Unmute',
  'chats.mute': 'Mute notifications', 'chats.archive': 'Archive', 'chats.unarchive': 'Restore', 'chats.requestUnavailable': 'This person cannot receive messages right now.',
  'chats.translateNotConfigured': 'Translation service is not configured. The original message is safe and unchanged.',
  'chats.camera': 'Camera', 'chats.gallery': 'Gallery', 'chats.closeImage': 'Close image',
  'chats.cameraDenied': 'Camera access is needed to take a photo.', 'chats.photoUnreadable': 'That photo could not be read.',
  'chats.deleteForMe': 'Delete for me', 'chats.deleteForEveryone': 'Delete for everyone',
  'chats.deleteForEveryoneConfirm': 'Delete this message for everyone? This cannot be undone.',
  'chats.clearSearch': 'Clear search', 'chats.emptyTitle': 'No messages yet', 'chats.sayHello': 'Say hello',
  'chats.backToList': 'Back to chats', 'chats.browseAll': 'View all chats', 'chats.untitledCircle': 'Circle',
  'chats.untitledChat': 'Chat', 'chats.emptyArchivedTitle': 'Nothing archived', 'chats.emptyArchivedBody': 'Conversations you archive will rest here.',
  'chats.emptyUnreadTitle': 'All caught up', 'chats.emptyUnreadBody': 'No unread conversations right now.',
  'chats.emptyCirclesTitle': 'No circles yet', 'chats.emptyCirclesBody': 'Gather your favorite people in a small circle.',

  'friends.title': 'Friends', 'friends.search': 'Find people by name or @username', 'friends.requests': 'Requests',
  'friends.addFriend': 'Add friend', 'friends.incoming': 'Received', 'friends.outgoing': 'Sent',
  'friends.empty': 'Your circle of friends starts here', 'friends.emptyBody': 'Search for someone by their @username and send a request.',
  'friends.noRequests': 'No pending requests', 'friends.sendRequest': 'Send request', 'friends.requestSent': 'Request sent',
  'friends.cancelRequest': 'Cancel request', 'friends.removeFriend': 'Remove friend', 'friends.removeConfirm': 'Remove {name} from your friends?',
  'friends.blockUser': 'Block {name}', 'friends.blockConfirm': 'Block {name}? They will not be able to message or find you.',
  'friends.blocked': 'Blocked', 'friends.reportUser': 'Report {name}', 'friends.sharedCircles': 'Shared circles',
  'friends.recentlyActive': 'Recently active', 'friends.friendSince': 'Friends since {date}', 'friends.message': 'Message',
  'friends.pendingBadge': 'Pending', 'friends.searchHint': 'Search to add new friends',
  'friends.loading': 'Gathering your people…', 'friends.clearSearch': 'Clear search',

  'games.title': 'Games', 'games.subtitle': 'A little play, a little closer.', 'games.featured': 'Featured',
  'games.conversation': 'Just us, talking', 'games.word': 'Words & riddles', 'games.multiplayer': 'Live rooms',
  'games.play': 'Play', 'games.playNow': 'Play now', 'games.playWithFriend': 'Play with a friend', 'games.singlePlayer': 'Solo',
  'games.players': '{count} players', 'games.duration': '{min} min', 'games.about': 'About this game',
  'games.howToPlay': 'How to play', 'games.createRoom': 'Create a private room', 'games.joinRoom': 'Join with a code',
  'games.roomCode': 'Room code', 'games.enterCode': 'Type the 6-character code', 'games.join': 'Join room',
  'games.waitingRoom': 'Waiting room', 'games.ready': 'Ready', 'games.notReady': 'Not ready', 'games.startGame': 'Start game',
  'games.waitingForHost': 'Waiting for the host to start…', 'games.waitingForPlayers': 'Share the code. You need at least two players.',
  'games.copyCode': 'Copy code', 'games.leaveRoom': 'Leave room', 'games.rematch': 'Play again', 'games.backToLibrary': 'Back to games',
  'games.yourTurn': 'Your turn', 'games.theirTurn': 'Their turn', 'games.chooseAnswer': 'Choose your answer', 'games.next': 'Next',
  'games.reveal': 'Reveal', 'games.score': 'Score', 'games.round': 'Round {n}', 'games.winner': 'Winner', 'games.draw': 'A draw',
  'games.youWon': 'You won', 'games.youLost': 'A good game', 'games.finished': 'Game finished', 'games.history': 'Recent sessions',
  'games.noHistory': 'No completed games yet. Your sessions will appear here.', 'games.host': 'Host', 'games.youAreHost': 'You are the host',
  'games.roomNotFound': 'Room not found. Check the code.', 'games.needReady': 'Everyone needs to be ready first.',
  'games.inviteHint': 'Invite a friend to this room with the code.', 'games.chooseCell': 'Choose a square', 'games.chooseColumn': 'Choose a column',
  'games.choosePick': 'Choose rock, paper or scissors', 'games.pick': 'Pick', 'games.turn': 'Turn', 'games.correct': 'Correct',
  'games.wrong': 'Not this time', 'games.question': 'Question {n} of {total}', 'games.guess': 'Guess', 'games.guessHint': 'Make a guess from {low} to {high}',
  'games.secretCorrect': '{name} found the number {number}!', 'games.storyPrompt': 'Add one sentence to the story',
  'games.storyFinished': 'What a story.', 'games.shuffle': 'Shuffle', 'games.revealAnswer': 'Show answer', 'games.passPlay': 'Pass & play',
  'games.soloHint': 'Play at your own pace.', 'games.saved': 'Saved automatically',
  'games.answerLocked': 'Answer locked in', 'games.higher': 'Higher ↑', 'games.lower': 'Lower ↓', 'games.correctGuess': 'Correct!',
  'games.secretWas': 'The number was {n}', 'games.inProgress': 'In progress', 'chats.jump': 'Jump to latest',
  'games.minutesShort': '{min} min', 'games.emptyTitle': 'The games are resting',
  'games.emptyBody': 'Take a breath, then come back to play.', 'games.backHome': 'Back to home',

  'profile.title': 'Profile', 'profile.edit': 'Edit profile', 'profile.bio': 'Bio', 'profile.status': 'Status',
  'profile.joined': 'Joined {date}', 'profile.friendCount': 'Friends', 'profile.circleCount': 'Circles', 'profile.gameCount': 'Games',
  'profile.changeAvatar': 'Change photo', 'profile.profileSaved': 'Profile updated.', 'profile.noBio': 'No bio yet. Add a line about yourself.',
  'profile.settings': 'Settings', 'profile.privacy': 'Privacy center', 'profile.language': 'Language', 'profile.theme': 'Appearance',
  'profile.notifications': 'Notifications', 'profile.wellbeing': 'Wellbeing', 'profile.blockedUsers': 'Blocked users',
  'profile.account': 'Account', 'profile.viewProfile': 'View profile', 'profile.usernameLabel': '@{username}',
  'profile.avatarHint': 'JPG, PNG or WebP · up to 25 MB', 'profile.loading': 'Opening your space…',
  'profile.emptyTitle': 'Your profile is still quiet', 'profile.emptyBody': 'Take a breath and try again, or add a few words about you.',
  'profile.addBio': 'Add a line',

  'settings.title': 'Settings', 'settings.preferences': 'Your space', 'settings.languageDesc': 'Choose the language you read best.',
  'settings.themeDesc': 'Make Kazeternal feel like yours.', 'settings.privacyDesc': 'Control what others can see.',
  'settings.notificationsDesc': 'Keep only the updates you want.', 'settings.wellbeingDesc': 'Quiet hours, breaks and a calmer pace.',
  'settings.accountDesc': 'Sessions, data and account access.', 'settings.signOut': 'Sign out', 'settings.signOutConfirm': 'Sign out of Kazeternal on this device?',
  'settings.about': 'About Kazeternal', 'settings.version': 'Version {version}', 'settings.saved': 'Settings saved.',
  'settings.appVersion': 'App version', 'settings.updateAvailable': 'Newer version available: {version}',
  'settings.themeNote': 'Kazeternal uses Obsidian, Pearl, Lavender, Mint, Peach and Sky across every theme.',
  'settings.languageNote': 'Chinese (Simplified and Traditional) and English are fully translated. Other languages cover the main navigation and common actions, with English as a fallback.',

  'theme.dark': 'Dark', 'theme.light': 'Light', 'theme.system': 'System', 'theme.darkDesc': 'Obsidian night, soft light.',
  'theme.lightDesc': 'Pearl morning, clear space.', 'theme.systemDesc': 'Follows your device appearance.',

  'privacy.title': 'Privacy center', 'privacy.onlineVisibility': 'Who can see when you are online',
  'privacy.visibilityEveryone': 'Everyone', 'privacy.visibilityFriends': 'Friends only', 'privacy.visibilityNobody': 'Nobody',
  'privacy.readReceipts': 'Read receipts', 'privacy.readReceiptsDesc': 'Others can see when you have read their messages. Turn off to keep read status private; read receipts are then hidden both ways.',
  'privacy.profileVisibility': 'Profile visibility', 'privacy.profileEveryone': 'Everyone', 'privacy.profileFriends': 'Friends only',
  'privacy.messageRequests': 'Message requests', 'privacy.messageRequestsDesc': 'Allow people outside your circle to start a conversation.',
  'privacy.sessions': 'Sessions', 'privacy.currentDevice': 'This device', 'privacy.signOutAll': 'Sign out of all other sessions',
  'privacy.exportData': 'Export your data', 'privacy.exportDesc': 'Download your profile, settings, conversations and messages as JSON.',
  'privacy.export': 'Download JSON', 'privacy.dataExported': 'Your data file is ready.', 'privacy.deleteAccount': 'Delete account',
  'privacy.deleteDesc': 'Permanently remove your account, messages and profile. This cannot be undone.',
  'privacy.deleteConfirm': 'Delete your account permanently?', 'privacy.noBlocked': 'You have not blocked anyone.',
  'privacy.visibilityDesc': 'Friends only is the gentlest default.',
  'privacy.signedOutAll': 'Other sessions have been signed out.',
  'privacy.discoverabilityNote': 'Profiles stay discoverable by username for friend requests. Private fields such as email and settings are never shown.',
  'privacy.currentSession': 'Supabase Auth · This device',
  'privacy.securityNote': 'Kazeternal does not claim end-to-end encryption. Messages are protected by secure authentication, transport encryption and database Row Level Security. Media is stored in a public-read bucket with unguessable links; do not share anything you would not want copied.',

  'wellbeing.title': 'Wellbeing', 'wellbeing.quietHours': 'Quiet hours', 'wellbeing.quietDesc': 'Notifications stay quiet during this time.',
  'wellbeing.from': 'From', 'wellbeing.to': 'To', 'wellbeing.breaks': 'Break reminders', 'wellbeing.breaksDesc': 'A gentle reminder to rest your eyes and move a little.',
  'wellbeing.interval': 'Remind me every', 'wellbeing.minutes': '{n} minutes', 'wellbeing.reduced': 'Reduced-distraction mode',
  'wellbeing.reducedDesc': 'Hide badges and soften extras so it is easier to be present.', 'wellbeing.summary': 'Notification summary',
  'wellbeing.summaryDesc': 'Group notifications into one calm digest.', 'wellbeing.sessionTime': 'This session: {min} minutes',
  'wellbeing.breakTime': 'Time for a slow breath. Stretch, sip some water, and look somewhere far away.',
  'wellbeing.breakDismiss': 'Thank you', 'wellbeing.breakLater': 'Later', 'wellbeing.quietActive': 'Quiet hours are active.',
  'wellbeing.gentleNote': 'Kazeternal never uses streaks or guilt to keep you here. Come and go as you please.',

  'notifications.title': 'Notifications', 'notifications.markAll': 'Mark all read', 'notifications.empty': 'Nothing new',
  'notifications.emptyBody': 'Requests, messages and invitations will appear here.', 'notifications.friendRequest': 'sent you a friend request',
  'notifications.friendAccepted': 'accepted your friend request', 'notifications.message': 'New message', 'notifications.groupAdded': 'added you to a circle',
  'notifications.groupJoined': 'joined your circle', 'notifications.new': 'New',

  'report.title': 'Report', 'report.reason': 'What happened?', 'report.harassment': 'Harassment or bullying',
  'report.spam': 'Spam or scam', 'report.inappropriate': 'Inappropriate content', 'report.impersonation': 'Impersonation',
  'report.other': 'Something else', 'report.details': 'Extra details', 'report.detailsPlaceholder': 'Share anything that helps us understand.',
  'report.submit': 'Submit report', 'report.sent': 'Thank you. Your report has been sent for review.',
  'report.desc': 'Reports are private. The person you report will not be told.',

  'account.title': 'Account', 'account.email': 'Email address', 'account.changePassword': 'Change password',
  'account.changePasswordDesc': 'We will email you a secure link to choose a new password.', 'account.sendLink': 'Send link',
  'account.emailSent': 'Check your inbox for the link.', 'account.sessions': 'Active sessions', 'account.sessionsDesc': 'Sign out everywhere if you used a shared device.',
  'account.delete': 'Delete account', 'account.deleteDesc': 'Start a permanent deletion from the Privacy center.',
  'account.goPrivacy': 'Open Privacy center', 'account.memberSince': 'Member since {date}',
  'account.sessionNote': 'Session tokens are stored locally on this device and refreshed securely. Sign out of all other sessions if you used a shared device.',

  'errors.generic': 'Something went wrong. Please try again.', 'errors.required': 'This field is required.',
  'errors.credentials': 'Incorrect email or password.', 'errors.network': 'Network unavailable. Check your connection and try again.',
  'errors.emailInUse': 'This email already has an account.', 'errors.rateLimit': 'Too many attempts. Wait a moment and try again.',
  'errors.email': 'Enter a valid email address.', 'errors.username': 'Use 3–20 lowercase letters, numbers or underscores.',
  'errors.password': 'Use at least 8 characters.', 'errors.passwordMatch': 'Passwords do not match.', 'errors.bioLong': 'Keep your bio under 160 characters.',
  'errors.fileTooLarge': 'That file is larger than 25 MB.', 'errors.upload': 'Upload failed. Try a smaller file.',
  'errors.message': 'Message was not sent. Check your connection and try again.', 'errors.notAllowed': 'You do not have permission to do that.',
  'errors.notConfigured': 'This feature needs an extra service to be configured.',
  'errors.passwordsMismatch': 'The passwords do not match.', 'errors.code': 'Enter the 6-character room code.',
  'errors.usernameTaken': 'That username is already taken.', 'errors.friendSelf': 'You cannot add yourself.',

  'toast.copied': 'Copied to clipboard', 'toast.requestSent': 'Friend request sent.', 'toast.requestAccepted': 'You are now friends.',
  'toast.requestDeclined': 'Request declined.', 'toast.requestCancelled': 'Request cancelled.', 'toast.friendRemoved': 'Friend removed.',
  'toast.blocked': 'User blocked.', 'toast.unblocked': 'User unblocked.', 'toast.invited': 'Invite code copied.', 'toast.leftCircle': 'You left the circle.',
  'toast.pollPosted': 'Poll posted.', 'toast.messageDeleted': 'Message deleted.', 'toast.messageEdited': 'Message updated.',
  'toast.profileSaved': 'Profile saved.', 'toast.linkCopied': 'Link copied.', 'toast.gameLeft': 'You left the room.',
  'toast.messageHidden': 'Message hidden for you.',

  'time.today': 'Today', 'time.yesterday': 'Yesterday',
};

const zhCN: Record<string, string> = {
  ...Object.fromEntries(Object.keys(en).map((k) => [k, ''])),
  'common.loading': '加载中…', 'common.retry': '再试一次', 'common.cancel': '取消', 'common.save': '保存',
  'common.saving': '保存中…', 'common.delete': '删除', 'common.remove': '移除', 'common.close': '关闭',
  'common.back': '返回', 'common.next': '下一步', 'common.done': '完成', 'common.confirm': '确认',
  'common.send': '发送', 'common.edit': '编辑', 'common.search': '搜索', 'common.copy': '复制',
  'common.copied': '已复制', 'common.more': '更多', 'common.leave': '离开', 'common.error': '出了点问题',
  'common.online': '在线', 'common.offline': '离线', 'common.members': '成员', 'common.admin': '管理员',
  'common.owner': '创建者', 'common.you': '你', 'common.optional': '可选', 'common.create': '创建',
  'common.join': '加入', 'common.start': '开始', 'common.invite': '邀请', 'common.report': '举报',
  'common.block': '拉黑', 'common.unblock': '解除拉黑', 'common.add': '添加', 'common.accept': '接受',
  'common.reject': '拒绝', 'common.pending': '待处理', 'common.added': '已添加', 'common.viewAll': '查看全部',
  'common.saved': '已保存', 'common.uploading': '上传中…', 'common.unknown': '未知', 'common.now': '刚刚',
  'common.regenerate': '换一组', 'common.all': '全部', 'common.new': '新', 'common.someone': '有人',

  'nav.home': '首页', 'nav.chats': '聊天', 'nav.games': '游戏', 'nav.friends': '好友', 'nav.profile': '我的',

  'brand.tagline': '风不止，爱不止', 'brand.meaning': 'The wind never stops, and neither does love.',
  'brand.sharedE': 'Kaze + eternal，共用一个 “e”。像两个人一起握住同一件珍贵的东西。',

  'auth.welcomeTitle': '更近的对话，更好的时光。', 'auth.welcomeBody': '给你在乎的人，一个安静的地方。聊天、分享小小的瞬间，一起玩——无论相隔多远。',
  'auth.getStarted': '开启我们的故事', 'auth.haveAccountLogin': '我已经有账号',
  'auth.feature1Title': '再远，也很近', 'auth.feature1Body': '消息、语音和照片实时抵达。风能跨越的距离，爱也可以。',
  'auth.feature2Title': '像家一样的圈子', 'auth.feature2Body': '把喜欢的人放进小圈子，投票、公告、分享日常，一件都不少。',
  'auth.feature3Title': '一起玩，慢慢聊', 'auth.feature3Body': '灵魂提问、文字游戏、实时多人房间，两个人或一群人都有得玩。',
  'auth.onboardingNext': '继续', 'auth.onboardingSkip': '跳过',
  'auth.loginTitle': '欢迎回来', 'auth.loginSubtitle': '你牵挂的人，都在这里。',
  'auth.email': '邮箱', 'auth.password': '密码', 'auth.username': '用户名', 'auth.displayName': '显示名称',
  'auth.signIn': '登录', 'auth.signUp': '创建账号', 'auth.signOut': '退出登录',
  'auth.noAccount': '第一次来到 Kazeternal？', 'auth.haveAccount': '已经有账号了？',
  'auth.forgot': '忘记密码？', 'auth.resetTitle': '重置密码', 'auth.resetSubtitle': '输入邮箱，我们会发送一条安全的密码重置链接。',
  'auth.resetSent': '重置链接已发送。请打开邮箱并点击链接。', 'auth.sendReset': '发送重置链接',
  'auth.signUpTitle': '给爱留一点空间', 'auth.signUpSubtitle': '你的故事从一个名字开始。',
  'auth.usernameHint': '3–20 个小写字母、数字或下划线。', 'auth.passwordHint': '至少 8 个字符。',
  'auth.verifyTitle': '查收你的邮箱', 'auth.verifyBody': '我们向 {email} 发送了一封验证邮件。点击邮件里的链接，即可完成注册。在这台设备上打开链接会自动回到 Kazeternal。',
  'auth.resend': '重新发送邮件', 'auth.resendSent': '新的验证邮件已发出。', 'auth.backToLogin': '返回登录',
  'auth.newPassword': '新密码', 'auth.updatePassword': '更新密码', 'auth.passwordUpdated': '密码已更新。',
  'auth.invalidReset': '这个重置链接无效或已过期。', 'auth.continue': '继续',
  'auth.authCallback': '正在验证链接…', 'auth.authCallbackError': '链接验证失败。请重新获取链接后再试。',
  'auth.emailNotVerified': '请先验证邮箱，然后登录。', 'auth.or': '或', 'auth.privacyNote': '继续使用即表示你愿意让 Kazeternal 始终友善、彼此尊重。',

  'onboarding.step': '第 {current} 步，共 3 步', 'onboarding.welcome': '留一点只属于你们的空间',
  'onboarding.nameTitle': '我们该怎么称呼你？', 'onboarding.nameBody': '这是对方会看到的那个名字。',
  'onboarding.nameHint': '之后随时可以在资料里修改。', 'onboarding.namePlaceholder': '你的名字',
  'onboarding.avatarTitle': '选一张小小的头像', 'onboarding.avatarBody': '一张照片、一片天空，像你的都可以。',
  'onboarding.avatarUpload': '选择照片', 'onboarding.avatarOptional': '可以不选，之后随时更换。',
  'onboarding.dateTitle': '你们的故事从哪天开始？', 'onboarding.dateBody': '你们的纪念日，我们会好好记住。',
  'onboarding.dateLabel': '纪念日', 'onboarding.dateHint': '选一个只属于你们两个人的日子。',
  'onboarding.invalidDate': '请选择一个有效的日期，不能是未来。', 'onboarding.finish': '进入我们的空间',
  'onboarding.saved': '欢迎回家。',

  'home.morning': '早上好', 'home.afternoon': '下午好', 'home.evening': '晚上好',
  'home.subtitle': '今天的风，会带来一点好消息。', 'home.quickNewChat': '新对话', 'home.quickPlay': '玩一局',
  'home.quickFindFriends': '找朋友', 'home.recentChats': '最近对话', 'home.noChats': '还没有对话',
  'home.noChatsBody': '去找一位朋友，或创建一个圈子。你们的对话会在这里相聚。', 'home.startChat': '开始对话',
  'home.continuePlaying': '继续游戏', 'home.suggestedGames': '此刻，为你推荐', 'home.friendActivity': '圈子里的此刻',
  'home.noActivity': '现在没有朋友在线。发一句问候，让对方知道你在想他。',
  'home.starterTitle': '用一个问题，打开一扇门', 'home.friendsOnline': '{count} 位朋友在线', 'home.groups': '你的圈子',
  'home.noGroups': '还没有圈子', 'home.newCircle': '新建圈子', 'home.becauseQuiet': '免打扰时段已开启，通知会安静到 {time}。',
  'home.friendFallback': '朋友',
  'home.daysTogether': '天相伴', 'home.togetherSince': '我们从 {date} 开始',
  'home.milestoneNext': '下一个纪念日', 'home.milestone100': '100 天纪念', 'home.milestone500': '500 天纪念',
  'home.milestoneYear': '1 周年纪念', 'home.milestoneYears': '{count} 周年纪念',
  'home.milestoneDaysLeft': '还有 {count} 天', 'home.milestoneOneDayLeft': '还有 1 天', 'home.milestoneToday': '就是今天',
  'home.setAnniversaryTitle': '你们的故事从哪天开始？',
  'home.setAnniversaryPrompt': '添加你们的纪念日，看看一起走过了多少天。',
  'home.setAnniversaryAction': '设置纪念日', 'home.dailyTitle': '今日一句',

  'chats.title': '聊天', 'chats.search': '搜索对话', 'chats.all': '全部', 'chats.unread': '未读',
  'chats.circles': '圈子', 'chats.archived': '已归档', 'chats.empty': '此刻很安静',
  'chats.emptyBody': '找朋友聊一句，或把喜欢的人聚进一个圈子。', 'chats.newChat': '新对话', 'chats.newCircle': '新建圈子',
  'chats.circleName': '圈子名称', 'chats.circleNamePlaceholder': '周末的人', 'chats.circleDesc': '圈子简介',
  'chats.circleDescPlaceholder': '这个圈子用来做什么？', 'chats.createCircle': '创建圈子', 'chats.chooseMembers': '选择朋友',
  'chats.startDirect': '开始聊天', 'chats.newChatTitle': '想和谁说说话', 'chats.searchPeople': '按昵称或 @用户名搜索',
  'chats.noPeople': '没有找到', 'chats.messagePlaceholder': '写点温柔的话…', 'chats.editing': '正在编辑消息',
  'chats.replyingTo': '回复 {name}', 'chats.pin': '置顶', 'chats.unpin': '取消置顶', 'chats.reply': '回复',
  'chats.editMessage': '编辑', 'chats.deleteMessage': '删除', 'chats.deleteConfirm': '要为所有人删除这条消息吗？',
  'chats.translate': '翻译', 'chats.showOriginal': '看原文', 'chats.showTranslation': '看译文', 'chats.translatedLabel': '机器翻译 · {lang}',
  'chats.translating': '翻译中…', 'chats.translationUnavailable': '暂时无法翻译。', 'chats.pinnedMessages': '置顶消息',
  'chats.typing': '{name} 正在输入…', 'chats.typingMany': '有几个人正在输入…', 'chats.recording': '正在录音…',
  'chats.photo': '照片', 'chats.video': '视频', 'chats.file': '文件', 'chats.voice': '语音',
  'chats.sticker': '贴纸', 'chats.gif': 'GIF 动图', 'chats.emoji': '表情', 'chats.poll': '投票',
  'chats.recordVoice': '录一段语音', 'chats.stopRecording': '点击发送', 'chats.cancelRecording': '取消录音',
  'chats.noMessages': '说声你好吧。这里，是一段好故事的开始。', 'chats.noResults': '没有找到消息',
  'chats.searchMessages': '在对话中搜索', 'chats.circleInfo': '圈子详情', 'chats.groupSettings': '圈子设置',
  'chats.inviteCode': '邀请码', 'chats.createInvite': '生成邀请码', 'chats.inviteCopied': '邀请码已复制，7 天内有效。',
  'chats.joinCircle': '加入圈子', 'chats.enterCode': '输入邀请码', 'chats.addMembers': '添加好友',
  'chats.leaveCircle': '退出圈子', 'chats.leaveConfirm': '要退出这个圈子吗？', 'chats.makeAdmin': '设为管理员',
  'chats.removeMember': '移出圈子', 'chats.announcement': '群公告', 'chats.setAnnouncement': '设置置顶公告',
  'chats.saveAnnouncement': '保存公告', 'chats.pollQuestion': '向圈子提个问题', 'chats.pollOptions': '添加选项',
  'chats.createPoll': '发布投票', 'chats.votes': '{count} 票', 'chats.vote': '投票', 'chats.pollHint': '添加 2–6 个选项',
  'chats.messageMenu': '消息操作', 'chats.sending': '发送中…', 'chats.sent': '已发送', 'chats.delivered': '已送达',
  'chats.read': '已读', 'chats.edited': '已编辑', 'chats.deleted': '这条消息已删除',
  'chats.unsupported': '这里暂时无法查看这个附件。', 'chats.download': '下载', 'chats.stickerPicker': '贴纸',
  'chats.archivedNotice': '正在查看已归档对话', 'chats.muted': '已静音', 'chats.unmute': '取消静音',
  'chats.mute': '消息免打扰', 'chats.archive': '归档', 'chats.unarchive': '恢复', 'chats.requestUnavailable': '对方现在无法接收消息。',
  'chats.translateNotConfigured': '翻译服务尚未配置。原文已妥善保留，没有改变。',
  'chats.camera': '相机', 'chats.gallery': '相册', 'chats.closeImage': '关闭图片',
  'chats.cameraDenied': '需要相机权限才能拍照。', 'chats.photoUnreadable': '无法读取这张照片。',
  'chats.deleteForMe': '仅为我删除', 'chats.deleteForEveryone': '为所有人删除',
  'chats.deleteForEveryoneConfirm': '要为所有人删除这条消息吗？此操作无法撤销。',
  'chats.clearSearch': '清除搜索', 'chats.emptyTitle': '还没有消息', 'chats.sayHello': '说声你好',
  'chats.backToList': '返回消息', 'chats.browseAll': '查看全部对话', 'chats.untitledCircle': '圈子',
  'chats.untitledChat': '聊天', 'chats.emptyArchivedTitle': '还没有归档的对话', 'chats.emptyArchivedBody': '归档的对话会安静地留在这里。',
  'chats.emptyUnreadTitle': '消息都看完了', 'chats.emptyUnreadBody': '现在没有未读的对话。',
  'chats.emptyCirclesTitle': '还没有圈子', 'chats.emptyCirclesBody': '把喜欢的人聚进一个小圈子。',

  'friends.title': '好友', 'friends.search': '按昵称或 @用户名找人', 'friends.requests': '好友请求',
  'friends.addFriend': '添加好友', 'friends.incoming': '收到的', 'friends.outgoing': '发出的',
  'friends.empty': '你的朋友圈，从这里开始', 'friends.emptyBody': '用 @用户名搜索一个人，然后发出好友请求。',
  'friends.noRequests': '没有待处理的请求', 'friends.sendRequest': '发送请求', 'friends.requestSent': '请求已发送',
  'friends.cancelRequest': '取消请求', 'friends.removeFriend': '删除好友', 'friends.removeConfirm': '要把 {name} 从好友中移除吗？',
  'friends.blockUser': '拉黑 {name}', 'friends.blockConfirm': '要拉黑 {name} 吗？对方将无法给你发消息或找到你。',
  'friends.blocked': '已拉黑', 'friends.reportUser': '举报 {name}', 'friends.sharedCircles': '共同圈子',
  'friends.recentlyActive': '最近活跃', 'friends.friendSince': '{date} 成为好友', 'friends.message': '发消息',
  'friends.pendingBadge': '待处理', 'friends.searchHint': '搜索并添加新朋友',
  'friends.loading': '正在把朋友们聚过来…', 'friends.clearSearch': '清除搜索',

  'games.title': '游戏', 'games.subtitle': '玩一小会儿，靠近一点点。', 'games.featured': '精选',
  'games.conversation': '只是我们，聊聊天', 'games.word': '文字与谜语', 'games.multiplayer': '实时房间',
  'games.play': '开始', 'games.playNow': '立即开玩', 'games.playWithFriend': '和朋友一起玩', 'games.singlePlayer': '单人',
  'games.players': '{count} 人', 'games.duration': '约 {min} 分钟', 'games.about': '关于这个游戏',
  'games.howToPlay': '玩法', 'games.createRoom': '创建私密房间', 'games.joinRoom': '用房间码加入',
  'games.roomCode': '房间码', 'games.enterCode': '输入 6 位房间码', 'games.join': '加入房间',
  'games.waitingRoom': '等待室', 'games.ready': '准备', 'games.notReady': '未准备', 'games.startGame': '开始游戏',
  'games.waitingForHost': '等待房主开始…', 'games.waitingForPlayers': '分享房间码吧。至少需要两位玩家。',
  'games.copyCode': '复制房间码', 'games.leaveRoom': '离开房间', 'games.rematch': '再来一局', 'games.backToLibrary': '返回游戏',
  'games.yourTurn': '轮到你了', 'games.theirTurn': '对方正在思考', 'games.chooseAnswer': '选择你的答案', 'games.next': '下一题',
  'games.reveal': '揭晓', 'games.score': '得分', 'games.round': '第 {n} 轮', 'games.winner': '获胜者', 'games.draw': '平局',
  'games.youWon': '你赢了', 'games.youLost': '不错的一局', 'games.finished': '游戏结束', 'games.history': '最近对局',
  'games.noHistory': '还没有已完成的对局。结束后会显示在这里。', 'games.host': '房主', 'games.youAreHost': '你是房主',
  'games.roomNotFound': '没有找到房间，请检查房间码。', 'games.needReady': '需要所有玩家都准备好。',
  'games.inviteHint': '用这个房间码邀请朋友进来。', 'games.chooseCell': '选择一个格子', 'games.chooseColumn': '选择一列',
  'games.choosePick': '选择石头、剪刀或布', 'games.pick': '出拳', 'games.turn': '回合', 'games.correct': '答对了',
  'games.wrong': '这次没答对', 'games.question': '第 {n} 题，共 {total} 题', 'games.guess': '猜一猜',
  'games.guessHint': '在 {low} 到 {high} 之间猜一个数', 'games.secretCorrect': '{name} 猜中了数字 {number}！',
  'games.storyPrompt': '为故事添上一句话', 'games.storyFinished': '多好的故事。', 'games.shuffle': '换一题',
  'games.revealAnswer': '看答案', 'games.passPlay': '传递共玩', 'games.soloHint': '按自己的节奏来。', 'games.saved': '已自动保存',
  'games.answerLocked': '答案已提交', 'games.higher': '再高一点 ↑', 'games.lower': '再低一点 ↓', 'games.correctGuess': '猜中了！',
  'games.secretWas': '答案是 {n}', 'games.inProgress': '进行中', 'chats.jump': '跳到最新',
  'games.minutesShort': '{min} 分钟', 'games.emptyTitle': '游戏正在休息',
  'games.emptyBody': '先歇一会儿，再回来玩一局。', 'games.backHome': '回到首页',

  'profile.title': '我的', 'profile.edit': '编辑资料', 'profile.bio': '个人简介', 'profile.status': '状态',
  'profile.joined': '{date} 加入', 'profile.friendCount': '好友', 'profile.circleCount': '圈子', 'profile.gameCount': '对局',
  'profile.changeAvatar': '更换头像', 'profile.profileSaved': '资料已更新。', 'profile.noBio': '还没有简介。写一句关于你的话吧。',
  'profile.settings': '设置', 'profile.privacy': '隐私中心', 'profile.language': '语言', 'profile.theme': '外观',
  'profile.notifications': '通知', 'profile.wellbeing': '关怀模式', 'profile.blockedUsers': '黑名单',
  'profile.account': '账号', 'profile.viewProfile': '查看主页', 'profile.usernameLabel': '@{username}',
  'profile.avatarHint': 'JPG、PNG 或 WebP · 不超过 25 MB', 'profile.loading': '正在打开你的空间…',
  'profile.emptyTitle': '你的主页还安安静静的', 'profile.emptyBody': '深呼吸再试一次，或者写一句关于你的话。',
  'profile.addBio': '写一句',

  'settings.title': '设置', 'settings.preferences': '你的空间', 'settings.languageDesc': '选择你读起来最舒服的语言。',
  'settings.themeDesc': '让 Kazeternal 更像你的样子。', 'settings.privacyDesc': '决定别人可以看到什么。',
  'settings.notificationsDesc': '只保留你想要的消息。', 'settings.wellbeingDesc': '免打扰、休息提醒，和更从容的节奏。',
  'settings.accountDesc': '登录设备、数据与账号。', 'settings.signOut': '退出登录', 'settings.signOutConfirm': '要在这台设备上退出 Kazeternal 吗？',
  'settings.about': '关于 Kazeternal', 'settings.version': '版本 {version}', 'settings.saved': '设置已保存。',
  'settings.appVersion': '应用版本', 'settings.updateAvailable': '有新版本：{version}',
  'settings.themeNote': '无论哪种主题，Kazeternal 都用黑曜石、珠白、薰衣草、薄荷、蜜桃与天空色串起每个角落。',
  'settings.languageNote': '简体中文、繁體中文与 English 已完整翻译。其他语言覆盖主要导航和常用操作，其余内容以英文显示。',

  'theme.dark': '深色', 'theme.light': '浅色', 'theme.system': '跟随系统', 'theme.darkDesc': '黑曜石之夜，柔和微光。',
  'theme.lightDesc': '珠白清晨，干净明亮。', 'theme.systemDesc': '跟随设备的显示外观。',

  'privacy.title': '隐私中心', 'privacy.onlineVisibility': '谁可以看到你的在线状态',
  'privacy.visibilityEveryone': '所有人', 'privacy.visibilityFriends': '仅好友', 'privacy.visibilityNobody': '所有人不可见',
  'privacy.readReceipts': '已读回执', 'privacy.readReceiptsDesc': '对方可以看到你是否已读。关闭后，双方都看不到已读状态。',
  'privacy.profileVisibility': '个人主页可见范围', 'privacy.profileEveryone': '所有人', 'privacy.profileFriends': '仅好友',
  'privacy.messageRequests': '消息请求', 'privacy.messageRequestsDesc': '允许圈子外的人主动发起对话。',
  'privacy.sessions': '登录设备', 'privacy.currentDevice': '当前设备', 'privacy.signOutAll': '退出其他所有设备',
  'privacy.exportData': '导出你的数据', 'privacy.exportDesc': '以 JSON 格式下载你的资料、设置、对话和消息。',
  'privacy.export': '下载 JSON', 'privacy.dataExported': '数据文件已生成。', 'privacy.deleteAccount': '删除账号',
  'privacy.deleteDesc': '永久删除你的账号、消息和资料。此操作无法撤销。',
  'privacy.deleteConfirm': '要永久删除你的账号吗？', 'privacy.noBlocked': '你还没有拉黑任何人。',
  'privacy.visibilityDesc': '“仅好友”是最温柔的默认设置。', 'privacy.signedOutAll': '其他会话已退出。',
  'privacy.discoverabilityNote': '别人仍可通过用户名找到你并发起好友请求。邮箱与设置等私密信息永远不会显示。',
  'privacy.currentSession': 'Supabase Auth · 当前设备',
  'privacy.securityNote': 'Kazeternal 不宣称端到端加密。消息受安全登录、传输加密与数据库行级安全保护。媒体存放在公开读取的存储空间中，链接难以猜测；请不要分享你不希望被复制的内容。',

  'wellbeing.title': '关怀模式', 'wellbeing.quietHours': '免打扰时段', 'wellbeing.quietDesc': '在这段时间内，通知会保持安静。',
  'wellbeing.from': '开始', 'wellbeing.to': '结束', 'wellbeing.breaks': '休息提醒', 'wellbeing.breaksDesc': '温柔提醒你歇一歇眼睛，起来动一动。',
  'wellbeing.interval': '提醒间隔', 'wellbeing.minutes': '{n} 分钟', 'wellbeing.reduced': '减少干扰模式',
  'wellbeing.reducedDesc': '隐藏角标、减少额外提示，让注意力回到当下。', 'wellbeing.summary': '通知摘要',
  'wellbeing.summaryDesc': '把通知合并成一份安静的摘要。', 'wellbeing.sessionTime': '本次使用：{min} 分钟',
  'wellbeing.breakTime': '慢慢呼吸一下。伸个懒腰，喝口水，看看远处。',
  'wellbeing.breakDismiss': '好的', 'wellbeing.breakLater': '稍后', 'wellbeing.quietActive': '免打扰时段进行中。',
  'wellbeing.gentleNote': 'Kazeternal 不会用连续签到或愧疚感留住你。来去都由你。',

  'notifications.title': '通知', 'notifications.markAll': '全部标为已读', 'notifications.empty': '暂时没有新消息',
  'notifications.emptyBody': '好友请求、消息和邀请会出现在这里。', 'notifications.friendRequest': '向你发送了好友请求',
  'notifications.friendAccepted': '接受了你的好友请求', 'notifications.message': '新消息', 'notifications.groupAdded': '邀请你加入圈子',
  'notifications.groupJoined': '加入了你的圈子', 'notifications.new': '新',

  'report.title': '举报', 'report.reason': '发生了什么？', 'report.harassment': '骚扰或霸凌',
  'report.spam': '垃圾信息或诈骗', 'report.inappropriate': '不当内容', 'report.impersonation': '冒充他人',
  'report.other': '其他情况', 'report.details': '补充说明', 'report.detailsPlaceholder': '写下任何能帮助我们了解情况的信息。',
  'report.submit': '提交举报', 'report.sent': '谢谢你。你的举报已提交审核。',
  'report.desc': '举报内容会保密处理，对方不会收到通知。',

  'account.title': '账号', 'account.email': '邮箱地址', 'account.changePassword': '修改密码',
  'account.changePasswordDesc': '我们会给你发送一条安全链接，用来设置新密码。', 'account.sendLink': '发送链接',
  'account.emailSent': '请打开邮箱查收链接。', 'account.sessions': '登录会话', 'account.sessionsDesc': '如果在共用设备上登录过，请退出所有其他会话。',
  'account.delete': '删除账号', 'account.deleteDesc': '请在隐私中心发起永久删除。',
  'account.goPrivacy': '前往隐私中心', 'account.memberSince': '{date} 加入',
  'account.sessionNote': '登录凭据只保存在这台设备上，并会安全刷新。如果你用过共用设备，请退出其他所有会话。',

  'errors.generic': '出了点问题，请再试一次。', 'errors.required': '这一项不能为空。',
  'errors.credentials': '邮箱或密码不正确。', 'errors.network': '网络不可用，请检查网络后再试。',
  'errors.emailInUse': '这个邮箱已经注册过账号。', 'errors.rateLimit': '尝试次数过多，请稍等片刻再试。',
  'errors.email': '请输入有效的邮箱地址。', 'errors.username': '请使用 3–20 个小写字母、数字或下划线。',
  'errors.password': '密码至少需要 8 个字符。', 'errors.passwordMatch': '两次密码不一致。', 'errors.bioLong': '简介不能超过 160 个字符。',
  'errors.fileTooLarge': '文件超过 25 MB。', 'errors.upload': '上传失败，请换一个小一点的文件。',
  'errors.message': '消息没有发出。请检查网络后再试。', 'errors.notAllowed': '你没有权限这样做。',
  'errors.notConfigured': '这个功能还需要配置一项服务。', 'errors.passwordsMismatch': '两次密码不一致。',
  'errors.code': '请输入 6 位房间码。', 'errors.usernameTaken': '这个用户名已经被使用。', 'errors.friendSelf': '不能添加自己为好友。',

  'toast.copied': '已复制到剪贴板', 'toast.requestSent': '好友请求已发送。', 'toast.requestAccepted': '你们已经是好友了。',
  'toast.requestDeclined': '已拒绝请求。', 'toast.requestCancelled': '已取消请求。', 'toast.friendRemoved': '已删除好友。',
  'toast.blocked': '已拉黑。', 'toast.unblocked': '已解除拉黑。', 'toast.invited': '邀请码已复制。', 'toast.leftCircle': '已退出圈子。',
  'toast.pollPosted': '投票已发布。', 'toast.messageDeleted': '消息已删除。', 'toast.messageEdited': '消息已更新。',
  'toast.profileSaved': '资料已保存。', 'toast.linkCopied': '链接已复制。', 'toast.gameLeft': '已离开房间。',
  'toast.messageHidden': '已为你隐藏这条消息。',

  'time.today': '今天', 'time.yesterday': '昨天',
};

// Convert common Simplified characters to Traditional for the UI, with phrase overrides.
const S2T: Record<string, string> = Object.fromEntries(
  Array.from('们們这這为為与與个個么麼发發后後里裡没沒见見说說话話请請谢謝过過还還时時间間题題开開关關设設资資员員选選择擇记記录錄页頁账帳户戶号號码碼验驗证證邮郵链鏈删刪隐隱读讀状狀态態离離线線谁誰欢歡继繼续續戏戲动動标標签簽贴貼图圖视視频頻语語档檔举舉报報换換专專减減扰擾会會创創复復制製单單双雙边邊让讓对對将將从從内內两兩应應该該实實現現体體给給于於听聽写寫买買卖賣车車东東门門长長风風爱愛无無尽盡远遠亲親轻輕松鬆温溫静靜围圍转轉达達进進运運连連适適错錯误誤试試网網络絡传傳载載缩縮预預览覽确確认認声聲乐樂游遊谜謎独獨获獲胜勝负負结結历歷启啟闭閉样樣简簡注註册冊纸紙张張条條顶頂场場'.match(/.{2}/gu) || [])
    .map((pair) => [pair[0], pair[1]] as [string, string]),
);
const ZH_TW_PHRASES: Record<string, string> = Object.fromEntries([
  ['登录', '登入'], ['退出登录', '登出'], ['设置', '設定'], ['重置密码', '重設密碼'], ['发送', '傳送'], ['信息', '訊息'],
  ['消息', '訊息'], ['视频', '影片'], ['音频', '音訊'], ['默认', '預設'], ['保存', '儲存'], ['账户', '帳戶'],
  ['账号', '帳號'], ['创建账号', '建立帳號'], ['新建', '新增'], ['添加', '新增'], ['删除', '刪除'], ['文件', '檔案'],
  ['网络', '網路'], ['链接', '連結'], ['加载中', '載入中'], ['应用程序', '應用程式'], ['在线', '線上'], ['离线', '離線'],
  ['支持', '支援'], ['质量', '品質'], ['视频通话', '視訊通話'], ['屏幕', '螢幕'], ['程序', '程式'],
  ['找回', '找回'], ['欢迎', '歡迎'], ['用户', '使用者'], ['用户名', '使用者名稱'],
  ['发布', '發佈'], ['回复', '回覆'], ['撤回', '收回'], ['当前', '目前'], ['手机', '手機'], ['软件', '軟體'], ['数据', '資料'],
  ['导出', '匯出'], ['导入', '匯入'], ['搜索', '搜尋'], ['查找', '尋找'], ['反馈', '回饋'], ['社区', '社群'], ['优化', '最佳化'],
  ['实时', '即時'], ['房间', '房間'], ['游戏', '遊戲'], ['回忆', '回憶'], ['联系', '聯絡'],
  ['菜单', '選單'], ['选项', '選項'], ['复制', '複製'], ['粘贴', '貼上'], ['剪贴板', '剪貼簿'],
  ['头像', '頭像'], ['图片', '圖片'], ['相册', '相簿'], ['存储', '儲存'], ['发送失败', '傳送失敗'],
  ['已发送', '已傳送'], ['已读', '已讀'], ['编辑', '編輯'], ['资讯', '資訊'], ['记录', '紀錄'], ['签名', '簽名'],
] as [string, string][]);

function convertTW(text: string): string {
  let out = text;
  const phrases = Object.keys(ZH_TW_PHRASES).sort((a, b) => b.length - a.length);
  for (const phrase of phrases) {
    if (out.includes(phrase)) out = out.split(phrase).join(ZH_TW_PHRASES[phrase]);
  }
  let result = '';
  for (const ch of out) result += S2T[ch] || ch;
  return result;
}

const zhTW: Record<string, string> = Object.fromEntries(
  Object.entries(zhCN).map(([k, v]) => [k, v ? convertTW(v) : '']),
);
zhTW['common.saved'] = '已儲存';
zhTW['common.save'] = '儲存';
zhTW['common.saving'] = '儲存中…';
zhTW['settings.title'] = '設定';
zhTW['settings.saved'] = '設定已儲存。';
zhTW['auth.signIn'] = '登入';
zhTW['auth.signUp'] = '建立帳號';
zhTW['auth.signUpTitle'] = '為愛留一點空間';
zhTW['auth.loginTitle'] = '歡迎回來';
zhTW['privacy.title'] = '隱私中心';
zhTW['brand.tagline'] = '風不止，愛不止';
zhTW['nav.profile'] = '我的';
zhTW['home.daysTogether'] = '天相伴';
zhTW['home.togetherSince'] = '我們從 {date} 開始';
zhTW['home.milestoneNext'] = '下一個紀念日';
zhTW['home.milestone100'] = '100 天紀念';
zhTW['home.milestone500'] = '500 天紀念';
zhTW['home.milestoneYear'] = '1 週年紀念';
zhTW['home.milestoneYears'] = '{count} 週年紀念';
zhTW['home.milestoneDaysLeft'] = '還有 {count} 天';
zhTW['home.milestoneOneDayLeft'] = '還有 1 天';
zhTW['home.milestoneToday'] = '就是今天';
zhTW['home.setAnniversaryTitle'] = '你們的故事從哪天開始？';
zhTW['home.setAnniversaryPrompt'] = '加入你們的紀念日，看看一起走過了多少天。';
zhTW['home.setAnniversaryAction'] = '設定紀念日';
zhTW['home.dailyTitle'] = '今日一句';
zhTW['settings.appVersion'] = '應用版本';
zhTW['settings.updateAvailable'] = '有新版本：{version}';

const partial = (p: Record<string, string>) => p;

const hi = partial({
  'nav.home': 'होम', 'nav.chats': 'चैट', 'nav.games': 'गेम', 'nav.friends': 'दोस्त', 'nav.profile': 'प्रोफ़ाइल',
  'auth.signIn': 'साइन इन करें', 'auth.signUp': 'खाता बनाएँ', 'auth.email': 'ईमेल', 'auth.password': 'पासवर्ड',
  'auth.username': 'यूज़रनेम', 'auth.displayName': 'दिखने वाला नाम', 'common.save': 'सहेजें', 'common.cancel': 'रद्द करें',
  'common.send': 'भेजें', 'common.search': 'खोजें', 'chats.title': 'चैट', 'friends.title': 'दोस्त', 'games.title': 'गेम',
  'profile.title': 'प्रोफ़ाइल', 'settings.title': 'सेटिंग्स', 'auth.welcomeTitle': 'करीबी बातें। बेहतर पल।',
  'auth.getStarted': 'अपनी कहानी शुरू करें', 'auth.forgot': 'पासवर्ड भूल गए?', 'theme.dark': 'डार्क', 'theme.light': 'लाइट',
  'theme.system': 'सिस्टम', 'home.morning': 'सुप्रभात', 'home.afternoon': 'नमस्कार', 'home.evening': 'शुभ संध्या',
  'common.loading': 'लोड हो रहा है…', 'common.done': 'हो गया', 'common.close': 'बंद करें',
});

const ja = partial({
  'nav.home': 'ホーム', 'nav.chats': 'チャット', 'nav.games': 'ゲーム', 'nav.friends': 'フレンド', 'nav.profile': 'プロフィール',
  'auth.signIn': 'ログイン', 'auth.signUp': 'アカウントを作る', 'auth.email': 'メール', 'auth.password': 'パスワード',
  'auth.username': 'ユーザー名', 'auth.displayName': '表示名', 'common.save': '保存', 'common.cancel': 'キャンセル',
  'common.send': '送信', 'common.search': '検索', 'chats.title': 'チャット', 'friends.title': 'フレンド', 'games.title': 'ゲーム',
  'profile.title': 'プロフィール', 'settings.title': '設定', 'auth.welcomeTitle': 'もっと近い会話。もっといい時間。',
  'auth.getStarted': '物語をはじめる', 'auth.forgot': 'パスワードを忘れた？', 'theme.dark': 'ダーク', 'theme.light': 'ライト',
  'theme.system': 'システム', 'home.morning': 'おはよう', 'home.afternoon': 'こんにちは', 'home.evening': 'こんばんは',
  'common.loading': '読み込み中…', 'common.done': '完了', 'common.close': '閉じる', 'auth.loginTitle': 'おかえりなさい',
  'auth.signUpTitle': '愛のための小さな場所', 'brand.meaning': '風はやまず、愛もやまない。',
});

const ko = partial({
  'nav.home': '홈', 'nav.chats': '채팅', 'nav.games': '게임', 'nav.friends': '친구', 'nav.profile': '프로필',
  'auth.signIn': '로그인', 'auth.signUp': '계정 만들기', 'auth.email': '이메일', 'auth.password': '비밀번호',
  'auth.username': '사용자 이름', 'auth.displayName': '표시 이름', 'common.save': '저장', 'common.cancel': '취소',
  'common.send': '보내기', 'common.search': '검색', 'chats.title': '채팅', 'friends.title': '친구', 'games.title': '게임',
  'profile.title': '프로필', 'settings.title': '설정', 'auth.welcomeTitle': '더 가까운 대화, 더 좋은 순간.',
  'auth.getStarted': '이야기 시작하기', 'auth.forgot': '비밀번호를 잊었나요?', 'theme.dark': '다크', 'theme.light': '라이트',
  'theme.system': '시스템', 'home.morning': '좋은 아침이에요', 'home.afternoon': '좋은 오후예요', 'home.evening': '좋은 저녁이에요',
  'common.loading': '불러오는 중…', 'common.done': '완료', 'common.close': '닫기', 'auth.loginTitle': '다시 만나 반가워요',
  'auth.signUpTitle': '사랑을 위한 작은 공간', 'brand.meaning': '바람은 멈추지 않고, 사랑도 멈추지 않습니다.',
});

const es = partial({
  'nav.home': 'Inicio', 'nav.chats': 'Chats', 'nav.games': 'Juegos', 'nav.friends': 'Amigos', 'nav.profile': 'Perfil',
  'auth.signIn': 'Iniciar sesión', 'auth.signUp': 'Crear cuenta', 'auth.email': 'Correo', 'auth.password': 'Contraseña',
  'auth.username': 'Usuario', 'auth.displayName': 'Nombre visible', 'common.save': 'Guardar', 'common.cancel': 'Cancelar',
  'common.send': 'Enviar', 'common.search': 'Buscar', 'chats.title': 'Chats', 'friends.title': 'Amigos', 'games.title': 'Juegos',
  'profile.title': 'Perfil', 'settings.title': 'Ajustes', 'auth.welcomeTitle': 'Conversaciones más cercanas. Mejores momentos.',
  'auth.getStarted': 'Empieza tu historia', 'auth.forgot': '¿Olvidaste tu contraseña?', 'theme.dark': 'Oscuro', 'theme.light': 'Claro',
  'theme.system': 'Sistema', 'home.morning': 'Buenos días', 'home.afternoon': 'Buenas tardes', 'home.evening': 'Buenas noches',
  'common.loading': 'Cargando…', 'common.done': 'Listo', 'common.close': 'Cerrar', 'auth.loginTitle': 'Qué bueno verte',
  'auth.signUpTitle': 'Un pequeño espacio para el amor', 'brand.meaning': 'El viento no se detiene, y el amor tampoco.',
});

const fr = partial({
  'nav.home': 'Accueil', 'nav.chats': 'Discussions', 'nav.games': 'Jeux', 'nav.friends': 'Amis', 'nav.profile': 'Profil',
  'auth.signIn': 'Se connecter', 'auth.signUp': 'Créer un compte', 'auth.email': 'E-mail', 'auth.password': 'Mot de passe',
  'auth.username': 'Nom d’utilisateur', 'auth.displayName': 'Nom affiché', 'common.save': 'Enregistrer', 'common.cancel': 'Annuler',
  'common.send': 'Envoyer', 'common.search': 'Rechercher', 'chats.title': 'Discussions', 'friends.title': 'Amis', 'games.title': 'Jeux',
  'profile.title': 'Profil', 'settings.title': 'Réglages', 'auth.welcomeTitle': 'Des conversations plus proches. De meilleurs moments.',
  'auth.getStarted': 'Commencer votre histoire', 'auth.forgot': 'Mot de passe oublié ?', 'theme.dark': 'Sombre', 'theme.light': 'Clair',
  'theme.system': 'Système', 'home.morning': 'Bonjour', 'home.afternoon': 'Bel après-midi', 'home.evening': 'Bonsoir',
  'common.loading': 'Chargement…', 'common.done': 'Terminé', 'common.close': 'Fermer', 'auth.loginTitle': 'Content de vous revoir',
  'auth.signUpTitle': 'Un petit espace pour l’amour', 'brand.meaning': 'Le vent ne s’arrête jamais, et l’amour non plus.',
});

const de = partial({
  'nav.home': 'Start', 'nav.chats': 'Chats', 'nav.games': 'Spiele', 'nav.friends': 'Freunde', 'nav.profile': 'Profil',
  'auth.signIn': 'Anmelden', 'auth.signUp': 'Konto erstellen', 'auth.email': 'E-Mail', 'auth.password': 'Passwort',
  'auth.username': 'Benutzername', 'auth.displayName': 'Anzeigename', 'common.save': 'Speichern', 'common.cancel': 'Abbrechen',
  'common.send': 'Senden', 'common.search': 'Suchen', 'chats.title': 'Chats', 'friends.title': 'Freunde', 'games.title': 'Spiele',
  'profile.title': 'Profil', 'settings.title': 'Einstellungen', 'auth.welcomeTitle': 'Nähere Gespräche. Schöne Momente.',
  'auth.getStarted': 'Geschichte beginnen', 'auth.forgot': 'Passwort vergessen?', 'theme.dark': 'Dunkel', 'theme.light': 'Hell',
  'theme.system': 'System', 'home.morning': 'Guten Morgen', 'home.afternoon': 'Guten Tag', 'home.evening': 'Guten Abend',
  'common.loading': 'Wird geladen…', 'common.done': 'Fertig', 'common.close': 'Schließen', 'auth.loginTitle': 'Schön, dich zu sehen',
  'auth.signUpTitle': 'Ein kleiner Ort für die Liebe', 'brand.meaning': 'Der Wind hält nie an – die Liebe auch nicht.',
});

const pt = partial({
  'nav.home': 'Início', 'nav.chats': 'Conversas', 'nav.games': 'Jogos', 'nav.friends': 'Amigos', 'nav.profile': 'Perfil',
  'auth.signIn': 'Entrar', 'auth.signUp': 'Criar conta', 'auth.email': 'E-mail', 'auth.password': 'Senha',
  'auth.username': 'Usuário', 'auth.displayName': 'Nome de exibição', 'common.save': 'Salvar', 'common.cancel': 'Cancelar',
  'common.send': 'Enviar', 'common.search': 'Buscar', 'chats.title': 'Conversas', 'friends.title': 'Amigos', 'games.title': 'Jogos',
  'profile.title': 'Perfil', 'settings.title': 'Configurações', 'auth.welcomeTitle': 'Conversas mais próximas. Momentos melhores.',
  'auth.getStarted': 'Comece sua história', 'auth.forgot': 'Esqueceu a senha?', 'theme.dark': 'Escuro', 'theme.light': 'Claro',
  'theme.system': 'Sistema', 'home.morning': 'Bom dia', 'home.afternoon': 'Boa tarde', 'home.evening': 'Boa noite',
  'common.loading': 'Carregando…', 'common.done': 'Pronto', 'common.close': 'Fechar', 'auth.loginTitle': 'Que bom te ver',
  'auth.signUpTitle': 'Um pequeno espaço para o amor', 'brand.meaning': 'O vento nunca para, e o amor também não.',
});

const ar = partial({
  'nav.home': 'الرئيسية', 'nav.chats': 'الدردشات', 'nav.games': 'الألعاب', 'nav.friends': 'الأصدقاء', 'nav.profile': 'الملف',
  'auth.signIn': 'تسجيل الدخول', 'auth.signUp': 'إنشاء حساب', 'auth.email': 'البريد الإلكتروني', 'auth.password': 'كلمة المرور',
  'auth.username': 'اسم المستخدم', 'auth.displayName': 'الاسم الظاهر', 'common.save': 'حفظ', 'common.cancel': 'إلغاء',
  'common.send': 'إرسال', 'common.search': 'بحث', 'chats.title': 'الدردشات', 'friends.title': 'الأصدقاء', 'games.title': 'الألعاب',
  'profile.title': 'الملف', 'settings.title': 'الإعدادات', 'auth.welcomeTitle': 'محادثات أقرب. لحظات أجمل.',
  'auth.getStarted': 'ابدأ قصتك', 'auth.forgot': 'نسيت كلمة المرور؟', 'theme.dark': 'داكن', 'theme.light': 'فاتح',
  'theme.system': 'النظام', 'home.morning': 'صباح الخير', 'home.afternoon': 'مساء الخير', 'home.evening': 'مساء الخير',
  'common.loading': 'جارٍ التحميل…', 'common.done': 'تم', 'common.close': 'إغلاق', 'auth.loginTitle': 'أهلاً بعودتك',
  'auth.signUpTitle': 'مساحة صغيرة للحب', 'brand.meaning': 'الريح لا تتوقف، والحب كذلك.',
});

const id = partial({
  'nav.home': 'Beranda', 'nav.chats': 'Obrolan', 'nav.games': 'Permainan', 'nav.friends': 'Teman', 'nav.profile': 'Profil',
  'auth.signIn': 'Masuk', 'auth.signUp': 'Buat akun', 'auth.email': 'Email', 'auth.password': 'Kata sandi',
  'auth.username': 'Nama pengguna', 'auth.displayName': 'Nama tampilan', 'common.save': 'Simpan', 'common.cancel': 'Batal',
  'common.send': 'Kirim', 'common.search': 'Cari', 'chats.title': 'Obrolan', 'friends.title': 'Teman', 'games.title': 'Permainan',
  'profile.title': 'Profil', 'settings.title': 'Pengaturan', 'auth.welcomeTitle': 'Percakapan lebih dekat. Momen lebih baik.',
  'auth.getStarted': 'Mulai kisahmu', 'auth.forgot': 'Lupa kata sandi?', 'theme.dark': 'Gelap', 'theme.light': 'Terang',
  'theme.system': 'Sistem', 'home.morning': 'Selamat pagi', 'home.afternoon': 'Selamat siang', 'home.evening': 'Selamat malam',
  'common.loading': 'Memuat…', 'common.done': 'Selesai', 'common.close': 'Tutup', 'auth.loginTitle': 'Senang melihatmu lagi',
  'auth.signUpTitle': 'Ruang kecil untuk cinta', 'brand.meaning': 'Angin tak pernah berhenti, cinta juga tidak.',
});

const DICTS: Record<string, Record<string, string>> = { en, 'zh-CN': zhCN, 'zh-TW': zhTW, hi, ja, ko, es, fr, de, pt, ar, id };

function detectInitial(): string {
  try {
    const saved = localStorage.getItem('kazeternal-lang');
    if (saved && DICTS[saved]) return saved;
    const nav = (navigator.language || 'zh-CN').toLowerCase();
    if (nav.startsWith('zh-tw') || nav.startsWith('zh-hk') || nav.startsWith('zh-hant')) return 'zh-TW';
    if (nav.startsWith('zh')) return 'zh-CN';
    if (nav.startsWith('en')) return 'en';
    const short = nav.slice(0, 2);
    if (DICTS[short]) return short;
  } catch { /* no storage */ }
  return 'zh-CN';
}

interface LangState {
  lang: string;
  setLang: (lang: string) => void;
}

export const useLangStore = create<LangState>((set) => ({
  lang: detectInitial(),
  setLang: (lang) => {
    const next = DICTS[lang] ? lang : 'en';
    try { localStorage.setItem('kazeternal-lang', next); } catch { /* ignore */ }
    const opt = LANGUAGES.find((l) => l.code === next);
    document.documentElement.lang = next;
    document.documentElement.dir = opt?.rtl ? 'rtl' : 'ltr';
    set({ lang: next });
  },
}));

export function translate(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = DICTS[lang] || DICTS.en;
  let value = dict[key] || en[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) value = value.replaceAll(`{${k}}`, String(v));
  }
  return value;
}

export function useT() {
  const lang = useLangStore((s) => s.lang);
  const t = (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars);
  return { t, lang };
}

export function localeFor(lang: string): string {
  return LANGUAGES.find((l) => l.code === lang)?.code || 'en';
}

export function speechCode(lang: string): string {
  if (lang.startsWith('zh-CN')) return 'zh-CN';
  if (lang.startsWith('zh')) return 'zh-TW';
  return lang;
}
