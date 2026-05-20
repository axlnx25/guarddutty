// Types retournés par le backend pour le portail élève

export interface MyDuty {
  id: string;
  date: string;          // "2026-05-20"
  startTime: string;     // "06:00"
  endTime: string;       // "08:00"
  groupName: string;
  status: "PLANIFIEE" | "EN_COURS" | "TERMINEE" | "ANNULEE";
  side?: "NORTH" | "SOUTH";  // position de CET élève (null si pas assigné)
}

export interface MyPortal {
  user: {
    id: string;
    nom: string;
    prenom: string;
    role: string;
  };
  promotion: {
    id: string;
    name: string;
    code: string;
    groupSize: number;
    slotsPerCycle: number;
  };
  group: {
    id: string;
    name: string;
    memberCount: number;
  } | null;
  stats: {
    effectuees: number;
    aVenir: number;        // créneaux futurs de CET élève
    totalPlanifies: number; // tous créneaux de la promo
    annuleesMois: number;
  };
  nextDuty: MyDuty | null;
}

export interface CurrentDuty {
  id: string;
  groupName: string;
  startTime: string;
  endTime: string;
  date: string;
  north: { studentId: string; nom: string; prenom: string }[];
  south: { studentId: string; nom: string; prenom: string }[];
  // Règle : le backend NE renvoie PAS le matricule dans north/south
}

export interface PlanningSlotMember {
  studentId: string;
  nom: string;
  prenom: string;
  side: "NORTH" | "SOUTH";
  // Pas de matricule — règle de confidentialité
}

export interface PlanningSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  groupId: string;
  groupName: string;
  status: "PLANIFIEE" | "EN_COURS" | "TERMINEE" | "ANNULEE";
  isMyDuty: boolean;
  mySide?: "NORTH" | "SOUTH";
  members: PlanningSlotMember[];
}

export interface HistoryItem {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  groupName: string;
  status: "PLANIFIEE" | "EN_COURS" | "TERMINEE" | "ANNULEE";
  side?: "NORTH" | "SOUTH";
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: "RAPPEL" | "ANNONCE";
  read: boolean;
  createdAt: string;
}
