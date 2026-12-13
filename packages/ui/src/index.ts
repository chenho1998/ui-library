// Theme
export { ThemeProvider, useTheme, useLocale, usePortalContainer, getThemeScript, defaultLocale } from './theme/ThemeProvider';
export type { ThemeProviderProps, ColorScheme, Direction, Locale } from './theme/ThemeProvider';
export { LOCALES, zhLocale, jaLocale, esLocale, arLocale, type LocaleKey } from './theme/locales';
export { createTheme, withFont, withScaling } from './theme/createTheme';
export type { Theme, ThemeOptions, WithFontOptions } from './theme/createTheme';
export { FONT_STACKS } from './theme/fonts';
export { animeTheme, pixelTheme, brutalistTheme, sketchTheme, neonTheme, editorialTheme, terminalTheme } from './theme/themes';

// Layout and type
export * from './layout';
// Icons (from @chenho1998/icons; named re-exports preserve full tree-shaking)
export {
  createIcon,
  type IconProps,
  CheckIcon, MinusIcon, PlusIcon, XIcon,
  ChevronDownIcon, ChevronUpIcon, ChevronLeftIcon, ChevronRightIcon,
  ArrowUpIcon, ArrowDownIcon, SearchIcon,
  InfoIcon, SuccessIcon, WarningIcon, DangerIcon,
  CalendarIcon, MoreIcon, InboxIcon,
  HomeIcon, SettingsIcon, UsersIcon, FolderIcon, FileIcon, ChartIcon, BellIcon, ClockIcon, UploadIcon, StarIcon, MenuIcon, PanelLeftIcon,
  CopyIcon, TrashIcon, EditIcon, FilterIcon, SunIcon, MoonIcon, EyeIcon, EyeOffIcon, ExternalLinkIcon, RefreshIcon,
  ArrowLeftIcon, ArrowRightIcon, DownloadIcon, MailIcon, LockIcon, UserIcon, LogOutIcon, LinkIcon, HeartIcon,
  GripVerticalIcon, ImageIcon, GlobeIcon,
} from '@chenho1998/icons';
// Actions
export * from './actions';
// Forms
export * from './forms';
// Overlays
export * from './overlays';
// Feedback
export * from './feedback';
// Navigation
export * from './navigation';
// Data display
export * from './data';
// More components: navigation, inputs, overlays and utilities, data display, pickers
export { Sidebar, useSidebar, type SidebarProps, type SidebarItemProps, type SidebarGroupProps, type SidebarSubmenuProps } from './navigation/Sidebar';
export { Stepper, type StepperProps, type StepperStep } from './navigation/Stepper';
export {
  NavigationMenu,
  type NavigationMenuProps,
  type NavigationMenuContentProps,
  type NavigationMenuLinkProps,
  type NavigationMenuPanelProps,
} from './navigation/NavigationMenu';
export { ContextMenu, Menubar } from './overlays/menus';
export { CommandPalette, HoverCard, Kbd, ScrollArea, type CommandItem, type CommandPaletteProps, type ScrollAreaProps } from './overlays/more';
export {
  SegmentedControl, ToggleGroup, PinInput, FileUpload, Rating, TagInput,
  type SegmentedControlProps, type SegmentedControlItem, type ToggleGroupProps, type PinInputProps, type FileUploadProps, type RatingProps, type TagInputProps,
} from './forms/inputs';
export {
  Form, useForm,
  type FormProps, type UseFormOptions, type UseFormReturn, type FormErrors, type FieldRules,
  type InputProps, type CheckboxInputProps, type ValueInputProps,
} from './forms/Form';
export { TimePicker, DateRangePicker, type TimePickerProps, type DateRangePickerProps, type DateRange } from './forms/pickers';
export {
  CheckboxCard, CheckboxCardGroup, RadioCard, RadioCardGroup,
  type CheckboxCardProps, type CheckboxCardGroupProps, type RadioCardProps, type RadioCardGroupProps, type ChoiceCardIndicator,
} from './forms/ChoiceCard';
export { Editable, type EditableProps } from './forms/Editable';
export { Collapsible, type CollapsibleProps } from './data/Collapsible';
export {
  Timeline, TreeView, Stat, DescriptionList,
  type TimelineItemProps, type TreeNode, type TreeViewProps, type StatProps, type DescriptionListProps, type DescriptionItemProps,
} from './data/more';
export { Code, CodeBlock, type CodeProps, type CodeBlockProps } from './data/CodeBlock';
export { Sparkline, ProgressCircle, BarList, type SparklineProps, type ProgressCircleProps, type BarListProps, type BarListItem, type ChartTone } from './data/Charts';
export { DataTable, type DataTableProps, type DataTableColumn } from './data/DataTable';
export { SortableList, type SortableListProps, type SortableMove } from './data/SortableList';
export { Image, type ImageProps } from './data/Image';
export { Carousel, type CarouselProps, type CarouselSlideProps } from './data/Carousel';
export { ColorPicker, type ColorPickerProps } from './forms/ColorPicker';
export { Resizable, type ResizableProps, type ResizablePanelProps, type ResizableHandleProps } from './layout/Resizable';
export { Banner, type BannerProps } from './feedback/Banner';
// Utilities
export { cx, mergeRefs, useControllableState } from './utils';
export {
  useDisclosure, useMediaQuery, useClipboard, useDebouncedValue,
  type Disclosure, type Clipboard,
} from './utils/hooks';
export type { Size, Tone } from './utils';
