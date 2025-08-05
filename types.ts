

export enum MaritalStatus {
    SINGLE = 'أعزب',
    MARRIED = 'متزوج',
    DIVORCED = 'مطلق',
    WIDOWED = 'أرمل',
}

export interface TeachingSubject {
  id: string;
  subject: string;
  periods: number;
}

export interface PersonnelFile {
  id:string;
  name: string;
  type: 'pdf' | 'image' | 'doc';
  url: string; 
  size: string;
}

export interface Personnel {
  id: string;
  employeeId: string;
  name: string;
  role: string;
  customRole?: string;
  nationality: string;
  nationalId: string;
  maritalStatus: MaritalStatus;
  joinDate: string;
  email: string;
  phone: string;
  avatarUrl: string;
  qualification: string;
  specialization: string;
  graduationDate: string;
  hasProfessionalLicense?: boolean;
  teachingSubjects?: TeachingSubject[];
  files: PersonnelFile[];
  disabledOn?: string;
}

export interface Recommendation {
    id: string;
    text: string;
    responsibleParty: string;
    executionDuration: string;
}

export interface MeetingMinute {
  id:string;
  title: string;
  meetingNumber: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  attendees: string[]; // List of personnel IDs
  agenda: string[];
  recommendations: Recommendation[];
  // Legacy field for migration
  content?: string;
}


export enum MemberRole {
    CHAIRMAN = 'رئيس',
    VICE_CHAIRMAN = 'نائب',
    RAPPORTEUR = 'عضو مقرر',
    MEMBER = 'عضو',
}

export interface CommitteeMember {
  personnelId: string;
  role: MemberRole;
}

export interface Committee {
  id:string;
  category: string; // The name of the category template
  name: string; // Custom name for this specific instance
  referenceNumber: string;
  tasks: string[];
  members: CommitteeMember[];
  minutes: MeetingMinute[];
}

export interface Team {
  id: string;
  category: string;
  name: string;
  referenceNumber: string;
  tasks: string[];
  members: CommitteeMember[];
  minutes: MeetingMinute[];
}

export interface CommitteeCategory {
  id: string;
  name: string;
  objective: string;
  formationRules: string;
  decisionText: string;
  tasks: string[];
}

export interface TeamCategory {
  id: string;
  name: string;
  objective: string;
  formationRules: string;
  decisionText: string;
  tasks: string[];
}

export interface AssignmentTemplate {
  id: string;
  type: 'teacher' | 'admin';
  name: string;
  organizationalLink: string;
  objective: string;
  qualification: string;
  tasks: string[];
  decisionText?: string;
}

export interface CreatedAssignment {
    id: string;
    personnelId: string;
    templateId: string;
    creationDate: string;
    assignmentName: string;
    personnelName: string;
    status: 'active' | 'ended';
    endDate?: string;
}

export interface Visit {
  id: string;
  teacherId: string;
  executionStatus: 'مخطط لها' | 'تمت' | 'ملغاة';
  visitDay: string;
  visitDate: string; // ISO date string
  subject: string;
  period: string;
  grade: string;
  needsFollowUp: boolean;
  notes: string;
  evaluationScores?: { [key: string]: number };
  evaluationStrengths?: string[];
  evaluationImprovements?: string[];
  evaluationRecommendations?: string[];
}

export interface SchoolEvent {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
  color?: string;
  // Legacy field
  date?: string;
}

export enum PerformanceCycle {
  FIRST = 'الدورة الأولى',
  SECOND = 'الدورة الثانية',
  FINAL = 'التقييم الختامي',
}

export enum PerformanceLevel {
  EXCELLENT = 'متميز',
  ADVANCED = 'متقدم',
  SATISFACTORY = 'مرضي',
  NEEDS_IMPROVEMENT = 'يحتاج إلى تطوير',
  UNSATISFACTORY = 'غير مرضي',
}

export interface PerformanceCriterion {
  id: string;
  text: string;
  weight: number;
}

export interface PerformanceSection {
  id: string;
  title: string;
  criteria: PerformanceCriterion[];
}

export interface PerformanceEvaluationTemplate {
  id: string;
  jobRole: string; // e.g., 'معلم', 'وكيل المدرسة'
  sections: PerformanceSection[];
}

export interface PerformanceEvaluation {
  id: string;
  personnelId: string;
  templateId: string;
  evaluationCycle: PerformanceCycle;
  evaluationDate: string; // ISO date string
  scores: { [criterionId: string]: number }; // scores from 1-5
  finalScore: number; // calculated score 0-100
  performanceLevel: PerformanceLevel;
  strengths: string;
  improvementAreas: string;
  recommendations: string;
  notes?: string;
}

export interface Settings {
  schoolName: string;
  educationDirectorate: string;
  ministryNumber: string;
  logoUrl: string;
  academicYear: string;
  academicYearStartDate: string;
  firstSemesterEndDate: string;
  secondSemesterEndDate: string;
  principalName: string;
  studentCount: number;
  schoolStage: string;
  classroomCount: number;
  gradeCount: number;
  ministryEmail: string;
  contactPhone: string;
  district: string;
  city: string;
  committeeCategories: CommitteeCategory[];
  teamCategories: TeamCategory[];
  teacherRoles: string[];
  adminRoles: string[];
  assignmentTemplates: AssignmentTemplate[];
  events: SchoolEvent[];
  performanceCycle1StartDate?: string;
  performanceCycle1EndDate?: string;
  performanceCycle2StartDate?: string;
  performanceCycle2EndDate?: string;
  finalEvaluationStartDate?: string;
  finalEvaluationEndDate?: string;
  performanceEvaluationTemplates?: PerformanceEvaluationTemplate[];
}

export interface SwotItem {
  id: string;
  text: string;
}

export interface SwotAnalysis {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface OperationalObjective {
  id: string;
  text: string;
}

export interface Kpi {
  id: string;
  text: string; // The KPI itself, e.g., "Increase student scores by 5%"
  target: string; // The target value, e.g., "5%"
  currentValue: string;
}

export interface Initiative {
  id: string;
  name: string;
  description: string;
  objectiveIds: string[];
  responsible: string; // personnelId or committeeId or just text
  startDate: string; // ISO date
  endDate: string; // ISO date
  budget: number;
  kpis: Kpi[];
}

export interface OperationalPlan {
  vision: string;
  mission: string;
  swot: SwotAnalysis;
  objectives: OperationalObjective[];
  initiatives: Initiative[];
  monitoringTools: string;
  improvementTools: string;
}

export enum ReportDomain {
    SCHOOL_MANAGEMENT = 'الإدارة المدرسية',
    TEACHING_LEARNING = 'التعليم والتعلّم',
    LEARNING_OUTCOMES = 'نواتج التعلم',
    SCHOOL_ENVIRONMENT = 'البيئة المدرسية',
}

export enum Semester {
    FIRST = 'الفصل الأول',
    SECOND = 'الفصل الثاني',
    THIRD = 'الفصل الثالث',
}

export interface Report {
  id: string;
  title: string;
  domain: ReportDomain;
  academicWeek: string;
  date: string; // ISO date
  semester: Semester;
  implementer: string;
  beneficiary: string;
  objective: string;
  description: string;
  evidenceImage1?: string; // base64
  evidenceImage2?: string; // base64
  creatorName: string;
}

export enum SupervisionStatus {
    PRESENT = 'حاضر',
    ABSENT = 'غائب',
}

export enum BreakTime {
    FIRST = 'الفسحة الأولى',
    SECOND = 'الفسحة الثانية',
}

export interface Supervisor {
  id: string; // Unique ID for the list key
  personnelId: string;
  roleDistribution?: string;
  status: SupervisionStatus;
  substituteId?: string;
}

export interface MorningBroadcastSupervision {
  supervisorId?: string;
  topic?: string;
  status: SupervisionStatus;
  substituteId?: string;
}

export interface SupervisionRecord {
  id: string;
  day: string;
  date: string; // ISO date
  academicWeek: string;
  semester: Semester;
  breakTime?: BreakTime;
  supervisors: Supervisor[];
  morningBroadcast?: MorningBroadcastSupervision;
  notes?: string;
  creatorName: string;
}

export enum AddresseeHonorific {
    RESPECTED = 'المكرم',
    EXCELLENCY = 'سعادة',
    HIGHNESS = 'معالي',
}

export interface LetterTableData {
    headers: string[];
    rows: string[][];
}

export interface LetterDistribution {
    id: string;
    type: 'أصل' | 'صورة';
    recipient: string;
}

export interface Letter {
    id: string;
    referenceNumber: string;
    subject: string;
    title: string;
    addresseeHonorific: AddresseeHonorific;
    addresseeName: string;
    body: string;
    tableData?: LetterTableData;
    senderName: string;
    senderTitle: string;
    attachmentsCount: number;
    signatureUrl?: string; // base64
    sealUrl?: string; // base64
    qrCodeUrl?: string; // base64
    distributionList: LetterDistribution[];
    creationDate: string; // ISO date
}