import type { ChapterId } from '../types/study';

export interface CheatsheetSection {
  chapter: ChapterId;
  groupLabel: string;
  title: string;
  items: Array<{
    heading: string;
    points: string[];
  }>;
}

export const CHEATSHEET_SECTIONS: CheatsheetSection[] = [
  {
    chapter: 'mo-hinh-thuc-the-lien-ket-erd',
    groupLabel: 'Nhóm 1 (5 câu thi)',
    title: 'Ký hiệu và quy tắc đọc lược đồ ERD',
    items: [
      {
        heading: 'Ký hiệu hình khối (Chen)',
        points: [
          'Hình chữ nhật đơn: Thực thể mạnh (có khóa chính riêng, gạch chân nét liền).',
          'Hình chữ nhật đôi + hình thoi đôi: Thực thể yếu và quan hệ định danh; khóa bộ phận (partial key) gạch chân NÉT ĐỨT.',
          'Hình elip đơn: Thuộc tính đơn; Elip đôi: Thuộc tính đa trị (Phone, Tag); Elip nét đứt: Thuộc tính dẫn xuất (Tuổi từ Ngày sinh).',
          'Đường đôi (double line): Tham gia toàn bộ (min >= 1, bắt buộc tham gia). Đường đơn: Tham gia bộ phận (min = 0).',
        ],
      },
      {
        heading: 'Đọc bản số theo 2 ký pháp hay ra thi PTIT',
        points: [
          "Ký pháp chân chim (Crow's Foot): Đầu có chân chim 3 nhánh là phía NHIỀU (N), đầu thẳng là phía MỘT (1).",
          'Ký pháp mũi tên (Silberschatz): Đầu có mũi tên (← hoặc →) chĩa vào thực thể nào thì phía đó là MỘT (1); cạnh thẳng không mũi tên là phía NHIỀU (N).',
          'Hai mũi tên hai đầu (A ← R → B): Quan hệ 1-1. Không mũi tên hai đầu (A - R - B): Quan hệ N-N.',
          'Kế thừa ISA: "Student ISA Person" đọc là mọi Student đều là một Person (Person là lớp cha tổng quát, Student là lớp con).',
        ],
      },
    ],
  },
  {
    chapter: 'phu-thuoc-ham-va-bao-dong',
    groupLabel: 'Nhóm 2 (10 câu thi)',
    title: 'Tiên đề Armstrong, bao đóng và phủ tối thiểu',
    items: [
      {
        heading: 'Thuật toán tính bao đóng X⁺ và kiểm tra suy diễn',
        points: [
          'Khởi tạo X⁽⁰⁾ = X. Quét toàn bộ F: hễ gặp L → R mà L ⊆ tập hiện tại thì hợp R vào tập hiện tại. Lặp đến khi không thêm được thuộc tính nào nữa.',
          'X → Y suy ra được từ F (X → Y ∈ F⁺) khi và chỉ khi Y ⊆ X⁺.',
          'F1 ≡ F2 khi và chỉ khi mọi L → R ∈ F2 đều có R ⊆ L⁺ tính dưới F1, VÀ ngược lại mọi L → R ∈ F1 đều có R ⊆ L⁺ tính dưới F2.',
        ],
      },
      {
        heading: 'Thuộc tính thừa vế trái, FD dư thừa và phủ tối thiểu',
        points: [
          'Thuộc tính A ∈ X thừa ở vế trái của X → Y nếu Y ⊆ (X \\ {A})⁺ tính trên F.',
          'Phụ thuộc hàm X → Y dư thừa trong F nếu Y ⊆ X⁺ tính trên tập F \\ {X → Y}.',
          'Quy ước giáo trình: Elmasri (Minimal Cover) tách vế phải thành từng thuộc tính đơn; Silberschatz (Canonical Cover) gộp lại các FD cùng vế trái (ví dụ A → B, A → C thành A → BC).',
        ],
      },
    ],
  },
  {
    chapter: 'dai-so-quan-he',
    groupLabel: 'Nhóm 3 (5 câu thi)',
    title: 'Phép toán và đẳng thức Đại số quan hệ',
    items: [
      {
        heading: 'Các toán tử chính và ánh xạ SQL',
        points: [
          'σ_θ(R): Phép chọn (lọc hàng theo điều kiện θ). Phải làm TRƯỚC phép chiếu π nếu cột điều kiện bị loại bỏ khi chiếu.',
          'π_L(R): Phép chiếu (giữ các cột trong L, tự khử bộ trùng theo ngữ nghĩa tập hợp).',
          'R ⋈_θ S = σ_θ(R × S): Theta-join. Natural join (⋈) tự khớp theo mọi cột trùng tên; dùng ρ để đổi tên tránh đụng tên cột.',
          'Ngữ nghĩa tập hợp: ∪ tương ứng UNION (không phải UNION ALL), ∩ là INTERSECT, − là EXCEPT.',
          'Phép chia R(A, B) ÷ S(B): Trả về các giá trị A xuất hiện cùng MỌI giá trị B trong S.',
        ],
      },
      {
        heading: 'Đẳng thức tương đương và bẫy hay gặp',
        points: [
          'Phân phối chọn qua hợp: σ_θ(R ∪ S) = σ_θ(R) ∪ σ_θ(S). Lũy đẳng: σ_θ(σ_θ(R)) = σ_θ(R). Gộp chọn: σ_θ1(σ_θ2(E)) = σ_{θ1 ∧ θ2}(E).',
          'Đẩy chiếu qua nối R(A,B) ⋈ S(B,C): bắt buộc giữ lại thuộc tính nối chung B ở hai nhánh trước khi nối: π_{A,C}((π_{A,B}R) ⋈ (π_{B,C}S)).',
          "Cả hai môn X và Y: dùng phép giao (∩) hai tập SID, không viết Title='X' ∧ Title='Y' trên cùng một dòng.",
          'Chưa đăng ký / không khớp: dùng phép hiệu (Tất cả) − (Có khớp qua ⋈). Nếu chiếu theo thuộc tính không khóa (Title), nhớ giữ điều kiện lọc của bảng đích ở cả hai vế trừ.',
        ],
      },
    ],
  },
  {
    chapter: 'khoa-va-chuan-hoa-csdl',
    groupLabel: 'Nhóm 4 (5 câu thi)',
    title: 'Tìm khóa ứng viên và kiểm tra 1NF - 2NF - 3NF - BCNF',
    items: [
      {
        heading: 'Thuật toán tìm mọi khóa ứng viên (TN / TG)',
        points: [
          'Tập nguồn TN = thuộc tính KHÔNG xuất hiện ở vế phải của bất kỳ FD nào (bắt buộc nằm trong mọi khóa).',
          'Tập chỉ ở vế phải (không xuất hiện ở vế trái nào): không bao giờ cần thêm vào khóa.',
          'Nếu TN⁺ = R thì TN là khóa ứng viên DUY NHẤT. Ngược lại, ghép TN với các tập con tăng dần của tập trung gian TG (xuất hiện ở cả hai vế), giữ các tập K thỏa K⁺ = R và không chứa khóa nhỏ hơn nào.',
        ],
      },
      {
        heading: 'Điều kiện dạng chuẩn (giả sử đã ở 1NF)',
        points: [
          'Thuộc tính khóa (prime): thuộc ít nhất một khóa ứng viên. Thuộc tính không khóa (non-prime): không thuộc khóa ứng viên nào.',
          '2NF: Không tồn tại X → A (A không khóa) mà X là tập con thực sự của một khóa ứng viên (không có phụ thuộc bộ phận). Nếu mọi khóa chỉ có 1 thuộc tính thì tự động đạt 2NF.',
          '3NF: Với mọi X → A không tầm thường (A ∉ X), hoặc X là siêu khóa, HOẶC A là thuộc tính khóa.',
          'BCNF: Với mọi X → A không tầm thường, X BẮT BUỘC là siêu khóa.',
          'Phân rã BCNF khi gặp X → Y vi phạm trên R: tách R thành R1 = X ∪ Y và R2 = (R \\ Y) ∪ X để đảm bảo kết nối không mất mát thông tin.',
        ],
      },
    ],
  },
  {
    chapter: 'anh-xa-erd-sang-mo-hinh-quan-he',
    groupLabel: 'Nhóm 5 (5 câu thi)',
    title: '7 quy tắc ánh xạ ERD sang lược đồ quan hệ / DDL',
    items: [
      {
        heading: 'Thực thể và thuộc tính',
        points: [
          'Thực thể yếu W phụ thuộc chủ E: tạo bảng W có FK = PK(E), khóa chính ghép PK(PK(E), PartialKey). Nếu thực thể yếu nhiều tầng, PK tích lũy dần qua từng tầng và FK là khóa ngoại ghép trỏ về chủ trực tiếp.',
          'Thuộc tính tổng hợp (Address{Street, City, Zip}): trải phẳng thành các cột đơn lẻ trong cùng bảng.',
          'Thuộc tính đa trị (Tag, Phone): tách bảng phụ E_ATTR(OwnerID FK, Value, PK(OwnerID, Value)). Không dùng Tag1, Tag2 hay cột TEXT.',
          'Thuộc tính dẫn xuất (Tuổi): bỏ qua khi tạo bảng, tính bằng truy vấn hoặc VIEW.',
        ],
      },
      {
        heading: 'Mối quan hệ và kế thừa ISA',
        points: [
          'Quan hệ 1-1: đặt FK kèm UNIQUE ở một bảng (ưu tiên bảng phụ thuộc / tham gia toàn bộ, có thể đặt cột FK làm luôn PK).',
          'Quan hệ 1-N: lấy khóa chính phía 1 đặt làm FK ở bảng phía N. Nếu phía N tham gia toàn bộ (đường đôi) thì thêm NOT NULL.',
          'Quan hệ N-N (kể cả tự liên kết): tạo bảng trung gian chứa 2 FK tham chiếu 2 bảng gốc, đặt PK(FK1, FK2) và đưa thuộc tính của mối quan hệ vào bảng trung gian.',
          'Quan hệ ba ngôi (ternary): tạo 1 bảng quan hệ riêng chứa đủ 3 FK và thuộc tính mô tả (không tách thành 3 bảng nhị phân).',
          'Chuyên biệt hóa ISA (kiểu class-table): tạo bảng cha và các bảng con dùng chính khóa cha làm PK/FK -> cha; với đa kế thừa hình thoi, bảng con chung có hai FK cùng cột khóa trỏ về cả hai bảng cha trực tiếp.',
        ],
      },
    ],
  },
];
