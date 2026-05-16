// Shared, serializable types used by both server and client components.

export type Priority = "Low" | "Medium" | "High" | "Critical";
export type TicketStatus =
  | "Open"
  | "In Progress"
  | "Onsite"
  | "Resolved"
  | "Closed"
  | "Overdue";
export type SPKStatus =
  | "Scheduled"
  | "On The Way"
  | "Onsite"
  | "Completed"
  | "Cancelled";
export type Channel = "Email" | "WhatsApp" | "Web" | "Phone";

export type Ticket = {
  id: string;
  code: string;
  title: string;
  description: string;
  customer: string;
  customerId: string;
  customerAvatar: string | null;
  category: string;
  channel: Channel;
  priority: Priority;
  status: TicketStatus;
  difficulty: 1 | 2 | 3 | 5;
  assignedTo: string | null;
  technicianName?: string | null;
  technicianAvatar?: string | null;
  slaDueAt: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
};

export type Technician = {
  id: string;
  name: string;
  avatar: string | null;
  role: string;
  region: string | null;
  skills: string[];
  available: boolean;
  rating: number;
  totalSpk: number;
  difficultyScore: number;
  slaScore: number;
  efficiencyScore: number;
  finalScore: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  avatar: string | null;
  address: string | null;
};

export type SPK = {
  id: string;
  spkNumber: string;
  ticketId: string;
  technicianId: string;
  technicianName?: string | null;
  technicianAvatar?: string | null;
  ticketTitle?: string | null;
  customer?: string | null;
  start: string;
  end: string;
  location: string;
  status: SPKStatus;
};

export type Activity = {
  id: string;
  ticketId: string;
  type: string;
  message: string;
  actor: string;
  createdAt: string;
};

export type Review = {
  id: string;
  ticketId: string;
  technicianId: string;
  technicianName?: string | null;
  technicianAvatar?: string | null;
  customer: string;
  rating: number;
  comment: string | null;
  tags: string[];
  createdAt: string;
};

export type BA = {
  id: string;
  spkId: string;
  description: string;
  photoUrls: string[];
  customerSignature: string | null;
  approvedAt: string | null;
  createdAt: string;
};


export type ChatUser = {
  id: string;
  name: string;
  email: string | null;
  role: string;
  avatar: string | null;
};

export type Conversation = {
  id: string;
  type: "direct" | "group";
  title: string | null;
  createdAt: string;
  lastMessageAt: string | null;
  members: ChatUser[];
  lastMessage: {
    id: string;
    body: string;
    senderId: string;
    senderName: string;
    createdAt: string;
    hasAttachment: boolean;
  } | null;
  unread: number;
};

export type Attachment = {
  id: string;
  url: string;
  name: string;
  mime: string;
  size: number;
  kind: "image" | "file";
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string | null;
  body: string;
  createdAt: string;
  attachments: Attachment[];
};
