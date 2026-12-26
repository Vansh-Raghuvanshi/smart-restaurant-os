export type Station = "Tandoor" | "Curry" | "Drinks";

export type MenuCategory =
  | "Starters"
  | "Tandoor"
  | "Curries"
  | "Biryani & Breads"
  | "Drinks"
  | "Desserts";

export type Allergen = "Dairy" | "Nuts" | "Gluten" | "Shellfish" | "Soy";

export type SpiceLevel = 0 | 1 | 2 | 3;

export type PortionSize = "Half" | "Full";

export interface MenuAddon {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: MenuCategory;
  station: Station;
  image: string;
  fullPrice: number;
  halfPrice?: number;
  isVeg: boolean;
  isChefSpecial?: boolean;
  isBestseller?: boolean;
  spiceLevel: SpiceLevel;
  allergens: Allergen[];
  prepTimeMins: number;
  calories: number;
  available: boolean;
  addons: MenuAddon[];
}

export type TableStatus =
  | "Available"
  | "Ordering"
  | "Eating"
  | "Bill Requested"
  | "Help Needed";

export type FloorZone = "Main Hall" | "Window" | "Terrace" | "Bar Lounge";

export interface TableEntity {
  id: string;
  number: string; // e.g., "T1"
  name: string;   // e.g., "Table 01"
  capacity: number;
  zone: FloorZone;
  status: TableStatus;
  assignedWaiterId: string;
  diners: string[];
  seatedAt?: number;
  currentGuests: number;
  // Relative grid coordinates (%) for floor map
  x: number;
  y: number;
  shape: "round" | "rect" | "booth";
}

export interface StaffMember {
  id: string;
  name: string;
  role: "Waiter" | "Senior Captain" | "Chef" | "Bartender" | "Manager";
  initials: string;
  color: string;
  phone: string;
  shift: "Morning" | "Evening" | "Full Day";
  status: "On Duty" | "Break" | "Off Duty";
  tablesServed: number;
  avgRating: number;
  assignedZones: FloorZone[];
}

export interface CartItem {
  id: string; // unique line key
  menuItemId: string;
  name: string;
  image: string;
  station: Station;
  portion: PortionSize;
  spicePreference: SpiceLevel;
  addons: MenuAddon[];
  unitPrice: number;
  quantity: number;
  notes?: string;
  addedBy: string; // diner name for shared table cart
  prepTimeMins: number;
}

export type OrderStatus =
  | "Pending"    // Placed by guest, awaiting staff verification
  | "Verified"   // Accepted by staff, routed to kitchen stations
  | "Cooking"    // At least one item actively cooking
  | "Ready"      // All items marked ready by KDS
  | "Served"     // Delivered to table
  | "Paid"       // Settled & completed
  | "Cancelled";

export type OrderItemStatus = "Queued" | "Preparing" | "Ready";

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  image: string;
  station: Station;
  portion: PortionSize;
  spicePreference: SpiceLevel;
  addons: MenuAddon[];
  unitPrice: number;
  quantity: number;
  notes?: string;
  addedBy: string;
  prepTimeMins: number;
  status: OrderItemStatus;
  readyAt?: number;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g., "#KE-1042"
  tableId: string;
  tableNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: number;
  verifiedAt?: number;
  readyAt?: number;
  servedAt?: number;
  paidAt?: number;
  estimatedReadyAt: number;
  subtotal: number;
  tax: number;
  discount: number;
  tip: number;
  total: number;
  waiterName: string;
  specialInstructions?: string;
}

export type WaiterCallType = "Water" | "Napkins" | "Bill" | "Help";

export interface WaiterCall {
  id: string;
  tableId: string;
  tableNumber: string;
  type: WaiterCallType;
  note?: string;
  createdAt: number;
  status: "Open" | "Acknowledged" | "Resolved";
  assignedWaiterId: string;
}

export type PaymentMethod = "UPI" | "Card" | "Apple Pay / Wallet" | "Cash";

export interface PaymentRecord {
  id: string;
  orderIds: string[];
  tableId: string;
  tableNumber: string;
  subtotal: number;
  tax: number;
  discount: number;
  tip: number;
  tipPercent: number;
  total: number;
  splitMode: "Full" | "Equal" | "Custom";
  splitCount: number;
  method: PaymentMethod;
  paidAt: number;
  loyaltyEarned: number;
  receiptCode: string;
}

export interface Review {
  id: string;
  tableNumber: string;
  guestName: string;
  rating: number; // 1-5
  comment: string;
  tags: string[];
  createdAt: number;
  dishesOrdered: string[];
}

export interface UndoEntry {
  id: string;
  orderId: string;
  itemId: string;
  previousStatus: OrderItemStatus;
  previousOrderStatus: OrderStatus;
  label: string;
  timestamp: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: "info" | "success" | "warning" | "urgent";
}

export interface TriviaQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  funFact: string;
}

export interface LoyaltyState {
  points: number;
  lifetimePoints: number;
  tier: "Bronze" | "Gold" | "Ember Reserve";
  memberName: string;
  redeemedRewardIds: string[];
}

export interface RestaurantInfo {
  name: string;
  tagline: string;
  address: string;
  wifiName: string;
  wifiPassword: string;
  gstRate: number; // 0.05 (5% GST)
  currencySymbol: string;
}

export interface RestaurantState {
  restaurant: RestaurantInfo;
  menu: MenuItem[];
  tables: TableEntity[];
  staff: StaffMember[];
  orders: Order[];
  waiterCalls: WaiterCall[];
  payments: PaymentRecord[];
  reviews: Review[];
  carts: Record<string, CartItem[]>; // keyed by tableId
  loyalty: LoyaltyState;
  soundEnabled: boolean;
  undoStack: UndoEntry[];
  nightlyBaselineRevenue: number;
  turnaroundSamplesMins: number[];
  hourlySales: { hour: string; revenue: number; orders: number }[];
  weeklySales: { day: string; revenue: number; covers: number }[];
  lastUpdatedAt: number;
}
