import type { ChapterId, ChapterMeta, ExamSetId, ExamSetMeta } from '../types/study';

export const PTIT_EXAM_TOTAL_QUESTIONS = 30;
export const PTIT_EXAM_MINUTES = 40;
export const PTIT_THEORY_WEIGHT = 0.7;

export const EXAM_SETS: ExamSetMeta[] = [
  {
    id: 'n1-2026',
    name: 'N1 2026',
    title: 'Bài thực hành phần lý thuyết N1 2026',
    topics: 'ERD, ánh xạ quan hệ và chuẩn hóa',
    count: 143,
  },
  {
    id: 'n1-phan-2',
    name: 'N1 phần 2',
    title: 'Bài thực hành lý thuyết N1 phần 2',
    topics: 'Phụ thuộc hàm, khóa và dạng chuẩn',
    count: 107,
  },
  {
    id: 'onthiptit-dsqh',
    name: 'ĐSQH (onthiptit)',
    title: 'Đại số quan hệ - onthiptit.com',
    topics: 'Phép chọn σ, chiếu π, nối ⋈, chia ÷ và tương đương biểu thức',
    count: 35,
  },
];

export const EXAM_SET_BY_ID: Record<ExamSetId, ExamSetMeta> = EXAM_SETS.reduce(
  (acc, ex) => {
    acc[ex.id] = ex;
    return acc;
  },
  {} as Record<ExamSetId, ExamSetMeta>,
);

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'mo-hinh-thuc-the-lien-ket-erd',
    examGroup: 1,
    examCount: 5,
    shortTitle: 'Nhóm 1: Lược đồ ERD',
    title: 'Mô hình thực thể - liên kết (ERD)',
    description:
      'Chọn lược đồ ERD khớp mô tả hoặc đọc mô tả từ lược đồ: bản số 1-1, 1-N, N-N, thực thể yếu, thuộc tính đa trị/dẫn xuất, tham gia toàn bộ và ISA.',
  },
  {
    id: 'phu-thuoc-ham-va-bao-dong',
    examGroup: 2,
    examCount: 10,
    shortTitle: 'Nhóm 2: PTH & Bao đóng',
    title: 'Phụ thuộc hàm và bao đóng',
    description:
      'Tính bao đóng tập thuộc tính X⁺, kiểm tra suy diễn X → Y từ F, tương đương hai tập F1/F2, thuộc tính thừa vế trái, phụ thuộc hàm dư thừa và phủ tối thiểu.',
  },
  {
    id: 'dai-so-quan-he',
    examGroup: 3,
    examCount: 5,
    shortTitle: 'Nhóm 3: Đại số quan hệ',
    title: 'Đại số quan hệ',
    description:
      'Phép chọn σ, chiếu π, đổi tên ρ, hợp ∪, giao ∩, hiệu −, tích Descartes ×, nối tự nhiên ⋈, theta-join, chia ÷ và các luật tương đương biểu thức.',
  },
  {
    id: 'khoa-va-chuan-hoa-csdl',
    examGroup: 4,
    examCount: 5,
    shortTitle: 'Nhóm 4: Khóa & Chuẩn hóa',
    title: 'Khóa và chuẩn hóa CSDL',
    description:
      'Tìm siêu khóa, tìm mọi khóa ứng viên (phân loại TN/TG), xác định dạng chuẩn cao nhất (1NF, 2NF, 3NF, BCNF) và phân rã không mất mát về BCNF.',
  },
  {
    id: 'anh-xa-erd-sang-mo-hinh-quan-he',
    examGroup: 5,
    examCount: 5,
    shortTitle: 'Nhóm 5: Ánh xạ ERD',
    title: 'Ánh xạ ERD sang mô hình quan hệ',
    description:
      'Chuyển lược đồ ERD hoặc mô tả sang lược đồ quan hệ / DDL: quan hệ 1-1, 1-N, N-N, ba ngôi, tự liên kết, thực thể yếu nhiều tầng, thuộc tính đa trị và kế thừa ISA.',
  },
];

export const CHAPTER_BY_ID: Record<ChapterId, ChapterMeta> = CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch;
    return acc;
  },
  {} as Record<ChapterId, ChapterMeta>,
);
