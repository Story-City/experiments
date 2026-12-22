window.STAGES = [
  { id: 's1', title: 'Welcome tour' },
  { id: 's2', title: 'First location ask' },
  { id: 's3', title: 'Sign-up' },
  { id: 's4', title: 'Home' },
  { id: 's5', title: 'Starting a story' },
  { id: 's6', title: 'Playing a story' },
  { id: 's7', title: 'Daily step goal' },
  { id: 's8', title: 'Event codes' }
];

window.CHARTS = {
  location: { img: 'flows/location.png', caption: 'Location while using the app' },
  locationAlways: { img: 'flows/location-always.png', caption: 'Location all the time' },
  camera: { img: 'flows/camera.png', caption: 'Camera' },
  photos: { img: 'flows/photos.png', caption: 'Photos' },
  notifications: { img: 'flows/notifications.png', caption: 'Notifications' },
  steps: { img: 'flows/steps.png', caption: 'Motion and steps' },
  walk: { img: 'flows/walk-choice.png', caption: 'Choosing a walk' },
  healthConnect: { img: 'flows/health-connect.jpg', caption: 'Android: the second step screen (Health Connect), from NSC-1925' }
};

const PLACEHOLDER_MINE = '[Your solution]';
const PLACEHOLDER_WHY = '[Why this is better]';

window.FLOWS = [
  {
    id: 'F1', stage: 's4', short: 'popup over Home',
    title: 'Signing in: when steps get counted',
    finding: 'Step tracking popup on Home',
    now: 'Sign in. The “We count your steps” popup opens over Home before you tap anything.',
    brett: 'No popup. The step pill on the tab bar reads “Steps off · Tap to enable”; tapping it is the ask.',
    open: 'Brett has not decided between removing the popup and keeping it. Without it, no steps are counted until the player taps the pill.',
    code: 'v2/routes/Navigator.tsx:239', dev: 'Pixel 7 Pro', os: 'Android',
    before: 'videos/F1-before.mp4', after: 'videos/F1-after.mp4',
    charts: ['steps'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F2', stage: 's1', short: 'audio choice → steps',
    title: 'Welcome tour: choosing audio, then walking',
    finding: 'Step prompt from the audio choice',
    now: 'In the welcome tour, picking an audio option brings up the phone’s step prompt.',
    brett: 'The audio choice only sets audio. A “Turn on step counting” button in the walk dock asks; “Continue without walking” stays.',
    note: 'Not reachable in production today: the welcome tour sits behind a debug-only third door. Filmed with a test story.',
    code: 'WelcomeTour/useWelcomeTour.ts:58', dev: 'Pixel 7 Pro', os: 'Android',
    before: 'videos/F2-before.mp4', after: 'videos/F2-after.mp4',
    charts: ['steps', 'walk'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F3', stage: 's3', short: 'notifications',
    title: 'Creating an account: reminders',
    finding: 'Notification prompt at sign-up',
    now: 'Finish making an account and the notification prompt appears, with no reason shown.',
    brett: 'No prompt at sign-up. Reminders are scheduled only if notifications are already on (SC-3968).',
    open: 'Players who allow notifications after sign-up never get the sign-up reminders.',
    note: 'Only on phones with a step counter and step tracking off. Your page and NSC-2055 ask whether sign-up should instead explain step tracking.',
    code: 'Auth/hooks/useCompleteSignup.ts:21', dev: 'Pixel 7 Pro', os: 'Android',
    before: 'videos/F3-before.mp4', after: 'videos/F3-after.mp4',
    charts: ['notifications', 'steps'],
    mine: '[Your call: an explained step-tracking ask after sign-up, or Brett’s no-prompt version]', why: PLACEHOLDER_WHY
  },
  {
    id: 'F4', stage: 's7', short: 'reaching the goal',
    title: 'Daily step goal: reaching it',
    finding: 'Notification prompt when you hit your goal',
    now: 'Walk past your daily step goal and the notification prompt appears on its own.',
    brett: 'No prompt. Reminders are offered in the goal drawer (F5).',
    code: 'v2/hooks/useStepGoalWatcher.ts:42', dev: 'Pixel 7 Pro', os: 'Android',
    before: 'videos/F4-before.mp4', after: 'videos/F4-after.mp4',
    charts: ['notifications'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F5', stage: 's7', short: 'tomorrow’s goal',
    title: 'Daily step goal: setting tomorrow’s goal',
    finding: 'Notification prompt from the goal stepper',
    now: 'Tap + or − on tomorrow’s goal and the notification prompt appears.',
    brett: 'The stepper only changes the goal. The drawer’s existing “Enable notifications” row is the ask.',
    code: 'GoalReachedModal/useGoalReachedModal.ts:38', dev: 'Pixel 7 Pro', os: 'Android',
    before: 'videos/F5-before.mp4', after: 'videos/F5-after.mp4',
    charts: ['notifications'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F6', stage: 's5', short: 'Step mode → location',
    title: 'Starting a walk: Step mode and location',
    finding: 'Location prompt on a step walk',
    now: 'Choose the next chapter in walk mode, or reopen a story mid-walk, and location is asked for even in Step mode.',
    brett: 'Step mode never asks. Switching to a map mode, or tapping “Enable location”, does.',
    note: 'Shows after you decline location once on the story page: the walk asks a second time.',
    code: 'views/reader_view/useReaderView.ts:1522', dev: 'Pixel 7 Pro', os: 'Android',
    before: 'videos/F6-before.mp4', after: 'videos/F6-after.mp4',
    charts: ['location', 'walk'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F7', stage: 's6', short: 'photo → Photos (iPhone)',
    title: 'Story photo: saving it to the phone',
    finding: 'Photos prompt after taking a story photo',
    now: 'Take a photo in a story; it saves itself to the gallery, so the Photos prompt appears. iOS only: Android 13+ saves without asking.',
    brett: 'Auto-save only when photo access is already on. Otherwise the download button asks.',
    note: 'Only recording on an iPhone. Every other finding was filmed on Android.',
    code: 'MediaCaptureResult.tsx:45', dev: 'iPhone', os: 'iPhone',
    before: 'videos/F7-before.mp4', after: 'videos/F7-after.mp4',
    charts: ['photos'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F8', stage: 's8', short: 'redeeming → reminders',
    title: 'Event code: redeeming and reminders',
    finding: 'Notification prompt after redeeming a code',
    now: 'Redeem an event code; the notification prompt appears, and the screen never mentions reminders.',
    brett: 'No prompt on submit. A “Remind me when it starts” button asks.',
    open: 'An event that has already started still says “We’ll remind you before it starts” when no reminder is left to send.',
    code: 'services/notifications/storyEventReminders.ts:197', dev: 'Emulator', os: 'Android',
    before: 'videos/F8-before.mp4', after: 'videos/F8-after.mp4',
    charts: ['notifications'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F9', stage: 's2', short: 'Back on the explainer',
    title: 'First location ask: the explainer and Back',
    finding: 'Back on the location explainer still asks',
    now: 'Press Android back on the location explainer and the phone’s location prompt appears anyway.',
    brett: 'Back closes the explainer with no prompt, the same as declining.',
    open: 'In the first-run story on Android, Back on the explainer takes the story’s “declined” branch.',
    code: 'ProminentDisclosure/ProminentDisclosure.tsx:26', dev: 'Emulator', os: 'Android',
    before: 'videos/F9-before.mp4', after: 'videos/F9-after.mp4',
    charts: ['location'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'F10', stage: 's4', short: 'camera → location',
    title: 'Gem camera: location before the camera',
    finding: 'Gem camera asks for location first',
    now: 'Tap the camera dock button (Home or Map); the location explainer and prompt come before the camera.',
    brett: 'No change suggested: gems are pinned to a place and the explainer says why.',
    code: 'GemCaptureDockButton/useGemCaptureDockButton.ts:14', dev: 'Emulator', os: 'Android',
    before: 'videos/F10-before.mp4', after: null,
    charts: ['camera', 'location'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'M1', stage: 's4', short: 'second Android step screen', added: true,
    title: 'Android steps: the second screen (Health Connect)',
    finding: 'Health Connect asks again after the step prompt',
    now: 'After “Physical activity”, Android opens a second, separate Health Connect screen asking for background access to step data. It has its own two-refusal limit, and the phone’s own Health Connect app is where it is turned back on.',
    brett: 'Not in Brett’s findings or PR 185.',
    note: 'Added from NSC-1925, where someone reported about five prompts in a row. The screenshot shows one of them; a recording of the whole sequence is still to capture.',
    code: 'v2/providers/PedometerProvider.tsx', dev: 'Android', os: 'Android',
    before: null, after: null, still: 'screenshot',
    charts: ['healthConnect', 'steps'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  },
  {
    id: 'M2', stage: 's5', short: 'Settings only', added: true,
    title: 'Location all the time: Settings only',
    finding: 'Location “all the time” can only be switched on in Settings',
    now: 'On Android 11 and newer the phone offers no pop-up for “all the time”, so the app sends the player to Settings with a guide. Starting a story no longer asks for it (Daniel Hibbin, 2 Nov).',
    brett: 'Not in Brett’s findings or PR 185.',
    note: 'Shown from your permissions page flowchart; there is no recording of it yet.',
    code: 'PermissionAsk/decidePermissionAsk.ts', dev: 'Android', os: 'Android',
    before: null, after: null, still: 'chart',
    charts: ['locationAlways'], mine: PLACEHOLDER_MINE, why: PLACEHOLDER_WHY
  }
];

window.RULES = [
  'Ask only right after a tap whose obvious result is that ask.',
  'Say why first, in our own screen. The phone’s pop-up comes after.',
  'After a no, ask again only at the next tap that needs it. Never on a timer, and never when the app opens.',
  'When the phone will not show its pop-up any more, show the “Turn on in Settings” guide instead.'
];

window.LIMITS = {
  iPhone: [
    'Each pop-up appears once per install. After “Don’t Allow”, only Settings can change it.',
    'Location “Allow Once” ends when the app closes, so the app can ask again next time.',
    '“Always” location can be asked only after “While Using” is already on.',
    'Notifications can be switched on quietly, without a pop-up. Reminders then arrive silently.',
    'Photos set to “Limited” can be widened later with the photo picker, with no new pop-up.'
  ],
  Android: [
    'After the second “Don’t allow” the phone stops showing the pop-up (Android 11 and newer). Only Settings is left.',
    '“Only this time” for location and camera ends when the app closes.',
    '“All the time” location cannot be asked with a pop-up on Android 11 and newer. Settings only.',
    'Someone who picked approximate location can be asked again for precise.',
    'The notification pop-up exists only on Android 13 and newer. Older phones have notifications on.',
    'Saving photos needs no permission on Android 13 and newer.',
    'Health Connect is a separate screen with the same two-refusal limit.'
  ]
};

window.TO_CAPTURE = [
  { what: 'Adding a story to your queue at the end of a story fires the notification prompt with no explanation.', where: 'End of a story', code: 'routes/EndStory/useEndStory.ts (handleQueueCandidate)' },
  { what: 'Skipping ahead in the first-run story asks for location, notifications and steps back to back from one tap.', where: 'First-run story. Not changed by PR 185. Check whether players can reach it, or only the debug menu.', code: 'ScriptedFtue/FtueStory/useFtueStory.ts (landAt)' },
  { what: 'Brett’s F11: starting a Play Anywhere story opens the location explainer and prompt.', where: 'Starting a story. Brett has not built or filmed it.', code: 'In Brett’s notes' },
  { what: 'Brett’s F13: opening a chapter of a walking story shows “Want to track your steps?” before you do anything.', where: 'Playing a story. Brett has not built or filmed it.', code: 'In Brett’s notes' },
  { what: 'Brett’s separate bug: on the intro’s “Start Exploring” drawer, logging in or “Continue as Guest” leaves you on the intro until the app restarts.', where: 'Not a permission, but he flagged it.', code: 'Not investigated' }
];
