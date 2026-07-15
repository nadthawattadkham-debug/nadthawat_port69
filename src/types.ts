export interface SocialLinks {
  facebook?: string;
  line?: string;
  email?: string;
  website?: string;
  phone?: string;
}

export interface TeacherProfile {
  name: string;
  position: string; // เช่น ครู คศ.1, ครูชำนาญการพิเศษ
  school: string;
  department: string; // กลุ่มสาระการเรียนรู้
  academicYear: string;
  profileImage: string;
  bio?: string; // ประวัติโดยย่อและผลงานเด่น
  stats: {
    teachingHours: number; // ชั่วโมงการสอน/สัปดาห์
    plcHours: number; // ชั่วโมง PLC
    trainingHours: number; // ชั่วโมงพัฒนาตนเอง
  };
  socials: SocialLinks;
}

export interface Evidence {
  name: string;
  url: string;
  type: 'google-drive' | 'youtube' | 'website' | 'document' | 'image';
}

export interface PAIndicator {
  id: string; // e.g. "1.1"
  name: string; // e.g. "สร้างและพัฒนาหลักสูตร"
  score: number; // 1-4 คะแนนประเมินตนเอง
  description: string; // ผลการปฏิบัติงาน
  evidence: Evidence[];
}

export interface PADimension {
  id: string; // e.g. "dim-1"
  title: string; // e.g. "ด้านที่ 1 ด้านการจัดการเรียนรู้"
  indicators: PAIndicator[];
}

export interface ChallengeProposal {
  title: string; // ชื่อประเด็นท้าทาย
  background: string; // สภาพปัญหา
  methodology: string; // วิธีดำเนินการ
  resultsQuantitative: string; // ผลลัพธ์เชิงปริมาณ
  resultsQualitative: string; // ผลลัพธ์เชิงคุณภาพ
  progress: number; // เปอร์เซ็นต์ความสำเร็จ 0-100
  evidence: Evidence[];
}

export interface EducationItem {
  id: string;
  degree: string; // เช่น ปริญญาตรี ค.บ.
  major: string; // เช่น คอมพิวเตอร์ศึกษา
  institution: string; // สถาบันการศึกษา
  year: string; // ปีสำเร็จการศึกษา พ.ศ.
}

export interface AwardItem {
  id: string;
  title: string; // ชื่อรางวัล/ผลงานเด่น
  issuer: string; // หน่วยงานที่มอบ
  year: string; // ปี พ.ศ.
  description: string; // รายละเอียดเพิ่มเติม
  imageUrl?: string; // ลิงก์รูปภาพประกอบ
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
  evidence: Evidence[];
}

export interface NavItem {
  id: string; // e.g. "profile", "education", "dim-1", "dim-2", "dim-3", "challenge", "awards", "contact"
  label: string;
  isVisible: boolean;
}

export interface CustomChartDataPoint {
  id: string;
  name: string; // ตัวแปร เช่น "ชั่วโมงสอน", "ชั่วโมง PLC", "ผลสัมฤทธิ์ปลายภาค (%)"
  value: number; // ค่าสถิติ
  unit: string; // หน่วยนับ เช่น "ชั่วโมง", "%"
}

export interface PATeacherData {
  adminPassword?: string; // รหัสผ่านเข้าระบบจัดการหลังบ้าน (ค่าเริ่มต้นคือ '1234')
  navItems: NavItem[]; // การตั้งค่าเนวิเกชั่นหลัก
  profile: TeacherProfile;
  education: EducationItem[]; // ประวัติการศึกษา
  dimensions: PADimension[]; // ส่วนที่ 1 วPA
  challenge: ChallengeProposal; // ส่วนที่ 2.1 ประเด็นท้าทาย
  learnerResults?: { // ส่วนที่ 2.2 ผลลัพธ์ผู้เรียน
    description: string;
    evidence: Evidence[];
  };
  awards: AwardItem[]; // รางวัลที่ภาคภูมิใจ
  customSections: CustomSection[]; // ส่วนหรือหัวข้อเนื้อหาเพิ่มเติมที่ผู้ใช้สร้างเองได้
  chartData: CustomChartDataPoint[]; // ข้อมูลตัวเลขสำหรับแสดงผลเป็นกราฟในพอร์ต
}
