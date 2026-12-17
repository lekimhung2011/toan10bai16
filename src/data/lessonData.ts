// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 10 (KNTT) – BÀI 16: HÀM SỐ BẬC HAI
// Chương VI: Hàm số, đồ thị và ứng dụng – SGK trang 11–18 (số trang in ở chân trang)
// Mọi chuỗi có dạng { vi, en }. Công thức LaTeX trong $...$ (nội tuyến) hoặc $$...$$ (khối).
// Dùng String.raw nên chỉ cần MỘT dấu gạch chéo ngược: \dfrac, \mathbb{R}, \Delta ...
// Dấu phẩy thập phân tiếng Việt viết 2{,}26 (để KaTeX không chèn khoảng trắng); tiếng Anh viết 2.26.
// Không dùng ký hiệu đô-la liền sau bằng dấu ngoặc nhọn mở trong chuỗi. Xuống dòng thật = tách bước / dòng.
// Phiên âm IPA trong GLOSSARY KHÔNG dùng ký tự tổ hợp (combining) để không lỗi font trên điện thoại.
// =====================================================================

export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });

export type Level = 'basic' | 'standard' | 'advanced'; // Cơ bản / Chuẩn / Nâng cao
export type Curve = { expr: string; from: number; to: number; openFrom?: boolean; openTo?: boolean };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; curves: Curve[] };

// ---------------------------------------------------------------------
// 0. THÔNG TIN BÀI HỌC
// ---------------------------------------------------------------------
export const LESSON_META = {
  id: 'toan10-bai16-ham-so-bac-hai',
  title: T('Bài 16: Hàm số bậc hai', 'Lesson 16: Quadratic Functions'),
  chapter: T('Chương VI. Hàm số, đồ thị và ứng dụng', 'Chapter VI. Functions, Graphs and Applications'),
  book: T(
    'Toán 10 – Kết nối tri thức với cuộc sống · Trang 11–18',
    'Grade 10 Mathematics – Knowledge Connects with Life · Pages 11–18'
  ),
  pageRange: [11, 18] as [number, number],
  terms: [
    T('Hàm số bậc hai', 'Quadratic function'),
    T('Bảng giá trị', 'Table of values'),
    T('Parabol', 'Parabola'),
    T('Đỉnh', 'Vertex'),
    T('Trục đối xứng', 'Axis of symmetry'),
  ],
  skills: [
    T('Nhận biết hàm số bậc hai.', 'Recognize a quadratic function.'),
    T('Thiết lập bảng giá trị của hàm số bậc hai.', 'Set up a table of values of a quadratic function.'),
    T('Vẽ parabol (parabola) là đồ thị của hàm số bậc hai.', 'Draw a parabola, the graph of a quadratic function.'),
    T('Nhận biết các yếu tố cơ bản của đường parabol như đỉnh, trục đối xứng.', 'Identify basic elements of a parabola such as the vertex and the axis of symmetry.'),
    T('Nhận biết và giải thích các tính chất của hàm số bậc hai thông qua đồ thị.', 'Recognize and explain properties of a quadratic function through its graph.'),
    T('Vận dụng kiến thức về hàm số bậc hai và đồ thị vào giải quyết bài toán thực tiễn.', 'Apply quadratic functions and their graphs to real-life problems.'),
  ],
  openingQuestion: T(
    r`Bác Việt có một tấm lưới hình chữ nhật dài $20\text{ m}$. Bác muốn dùng tấm lưới này rào chắn ba mặt áp bên bờ tường của khu vườn nhà mình thành một mảnh đất hình chữ nhật để trồng rau. Hỏi hai cột góc hàng rào cần phải cắm cách bờ tường bao xa để mảnh đất được rào chắn của bác có diện tích lớn nhất?`,
    r`Mr. Viet has a rectangular piece of mesh $20\text{ m}$ long. He wants to use it to fence three sides next to a wall of his garden to form a rectangular plot for vegetables. How far from the wall must the two corner posts be placed so that the fenced plot has the largest area?`
  ),
};

// ---------------------------------------------------------------------
// 1. CHUỖI GIAO DIỆN (không cần AI dịch)
// ---------------------------------------------------------------------
export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 10 – Hàm số bậc hai', 'Grade 10 Math Assistant – Quadratic Functions'),
  tab1: T('Lý thuyết', 'Theory'),
  tab2: T('Phòng thí nghiệm', 'Parabola Lab'),
  tab3: T('SGK tương tác', 'Interactive Textbook'),
  tab4: T('Luyện tập', 'Practice'),
  tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'),
  glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'),
  nextHint: T('Gợi ý tiếp', 'Next hint'),
  solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'),
  listenSolution: T('Nghe lời giải', 'Listen to solution'),
  stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'),
  listen: T('Nghe', 'Listen'),
  submit: T('Chấm điểm', 'Check answers'),
  retry: T('Làm lại', 'Try again'),
  correct: T('Chính xác!', 'Correct!'),
  wrong: T('Chưa đúng', 'Not quite'),
  true_: T('Đúng', 'True'),
  false_: T('Sai', 'False'),
  yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'),
  simple: T('Hiểu nhanh', 'Quick idea'),
  page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'),
  level_standard: T('Chuẩn', 'Standard'),
  level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'),
  lv_th: T('Thông hiểu', 'Comprehension'),
  lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'),
  part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'),
  part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  // Nhãn các dòng trong thẻ từ vựng (Glossary dạng danh sách, không kẻ bảng)
  g_term: T('Từ tiếng Anh', 'English term'),
  g_ipa: T('Phiên âm IPA', 'IPA'),
  g_read: T('Cách đọc (bồi)', 'Sounds like (Vietnamese)'),
  g_vi: T('Nghĩa tiếng Việt', 'Vietnamese meaning'),
  g_listen: T('Nghe', 'Listen'),
  g_check: T('Đọc để kiểm tra', 'Read to check'),
  g_example: T('Ví dụ', 'Example'),
  speechUnsupported: T(
    'Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge để dùng nút “Đọc để kiểm tra”.',
    'This browser does not support speech recognition. Please use Chrome or Edge for the “Read to check” button.'
  ),
};

// ---------------------------------------------------------------------
// 2. LÝ THUYẾT (Tab 1) – 4 mục, có canvas tương tác
//    canvas: 'coeff' | 'parabola' | 'monotone2' | 'model'  (xem prompt)
// ---------------------------------------------------------------------
export const THEORY_SECTIONS = [
  {
    id: 'muc-1',
    pages: '11–12',
    canvas: 'coeff',
    title: T('1. Khái niệm hàm số bậc hai', '1. The concept of a quadratic function'),
    theory: [
      T(
        r`Hàm số bậc hai là hàm số cho bởi công thức $$y = ax^2 + bx + c,$$ trong đó $x$ là biến số, $a, b, c$ là các hằng số và $a \ne 0$.`,
        r`A quadratic function is a function given by the formula $$y = ax^2 + bx + c,$$ where $x$ is the variable, $a, b, c$ are constants and $a \ne 0$.`
      ),
      T(
        r`Tập xác định của hàm số bậc hai là $\mathbb{R}$.`,
        r`The domain of a quadratic function is $\mathbb{R}$.`
      ),
      T(
        r`Nhận xét: Hàm số $y = ax^2$ ($a \ne 0$) đã học ở lớp 9 là một trường hợp đặc biệt của hàm số bậc hai với $b = c = 0$.`,
        r`Remark: The function $y = ax^2$ ($a \ne 0$) learned in Grade 9 is a special case of a quadratic function with $b = c = 0$.`
      ),
      T(
        r`Ví dụ mở đầu (HĐ1): Diện tích mảnh đất bác Việt rào được là $S(x) = -2x^2 + 20x$ với $0 < x < 10$. Đây là hàm số bậc hai của biến số $x$ (với $a = -2$, $b = 20$, $c = 0$).`,
        r`Opening example (Activity 1): The area Mr. Viet can fence is $S(x) = -2x^2 + 20x$ with $0 < x < 10$. This is a quadratic function of $x$ (with $a = -2$, $b = 20$, $c = 0$).`
      ),
    ],
    simple: T(
      r`Hàm số bậc hai là hàm có $x^2$ là lũy thừa cao nhất và hệ số của $x^2$ phải khác $0$. Nếu hệ số của $x^2$ bằng $0$ thì nó chỉ còn là hàm số bậc nhất.`,
      r`A quadratic function has $x^2$ as its highest power and the coefficient of $x^2$ must be nonzero. If that coefficient is $0$, it becomes only a linear function.`
    ),
    pitfall: T(
      r`Hệ số $a$ phải khác $0$.
Với $y = (x - 1)(2 - 3x)$ phải khai triển trước rồi mới đọc $a, b, c$: $y = -3x^2 + 5x - 2$.
$y = \dfrac{1}{x^2}$ và $y = x^4 + 3x^2 + 2$ KHÔNG phải là hàm số bậc hai.`,
      r`The coefficient $a$ must be nonzero.
For $y = (x - 1)(2 - 3x)$, expand first and then read $a, b, c$: $y = -3x^2 + 5x - 2$.
$y = \dfrac{1}{x^2}$ and $y = x^4 + 3x^2 + 2$ are NOT quadratic functions.`
    ),
  },
  {
    id: 'muc-2',
    pages: '12–14',
    canvas: 'parabola',
    title: T('2. Đồ thị của hàm số bậc hai', '2. The graph of a quadratic function'),
    theory: [
      T(
        r`Ở lớp 9, đồ thị của $y = ax^2$ ($a \ne 0$) là parabol đối xứng qua trục $Oy$: quay bề lõm lên trên nếu $a > 0$, xuống dưới nếu $a < 0$.`,
        r`In Grade 9, the graph of $y = ax^2$ ($a \ne 0$) is a parabola symmetric about the y-axis: it opens upward if $a > 0$ and downward if $a < 0$.`
      ),
      T(
        r`Biến đổi: $$y = ax^2 + bx + c = a\left(x + \dfrac{b}{2a}\right)^2 - \dfrac{\Delta}{4a}, \quad \Delta = b^2 - 4ac.$$`,
        r`Transformation: $$y = ax^2 + bx + c = a\left(x + \dfrac{b}{2a}\right)^2 - \dfrac{\Delta}{4a}, \quad \Delta = b^2 - 4ac.$$`
      ),
      T(
        r`Điểm $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$ thuộc đồ thị và là điểm đặc biệt (đóng vai trò như gốc $O(0; 0)$ của đồ thị $y = ax^2$). Nếu $a > 0$ thì $I$ là điểm thấp nhất; nếu $a < 0$ thì $I$ là điểm cao nhất trên đồ thị.`,
        r`The point $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$ lies on the graph and is special (it plays the role of the origin $O(0; 0)$ of the graph of $y = ax^2$). If $a > 0$, $I$ is the lowest point; if $a < 0$, $I$ is the highest point on the graph.`
      ),
      T(
        r`Gọi $(P_0)$ là parabol $y = ax^2$. Nếu “dịch chuyển” $(P_0)$ theo vectơ $\overrightarrow{OI}$ thì ta thu được đồ thị $(P)$ của hàm số $y = ax^2 + bx + c$.`,
        r`Let $(P_0)$ be the parabola $y = ax^2$. If we “shift” $(P_0)$ by the vector $\overrightarrow{OI}$, we obtain the graph $(P)$ of $y = ax^2 + bx + c$.`
      ),
      T(
        r`Nhận xét: Đồ thị của hàm số bậc hai $y = ax^2 + bx + c$ ($a \ne 0$) là một đường parabol có đỉnh là điểm $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$, có trục đối xứng là đường thẳng $x = -\dfrac{b}{2a}$. Parabol này quay bề lõm lên trên nếu $a > 0$, xuống dưới nếu $a < 0$.`,
        r`Remark: The graph of a quadratic function $y = ax^2 + bx + c$ ($a \ne 0$) is a parabola with vertex $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$ and axis of symmetry the line $x = -\dfrac{b}{2a}$. It opens upward if $a > 0$ and downward if $a < 0$.`
      ),
      T(
        r`Các bước vẽ parabol $y = ax^2 + bx + c$:
1. Xác định toạ độ đỉnh $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$;
2. Xác định trục đối xứng $x = -\dfrac{b}{2a}$;
3. Xác định toạ độ các giao điểm của parabol với trục tung, trục hoành (nếu có) và một vài điểm đặc biệt trên parabol;
4. Vẽ parabol.`,
        r`Steps to draw the parabola $y = ax^2 + bx + c$:
1. Find the vertex $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$;
2. Find the axis of symmetry $x = -\dfrac{b}{2a}$;
3. Find the intersections with the y-axis and the x-axis (if any) and a few special points on the parabola;
4. Draw the parabola.`
      ),
    ],
    simple: T(
      r`Đồ thị hàm số bậc hai chính là parabol $y = ax^2$ được dời đi sao cho đỉnh chuyển từ $O$ đến $I$. Tìm đỉnh trước, kẻ trục đối xứng, rồi vẽ hai nhánh đối xứng nhau qua trục.`,
      r`The graph of a quadratic function is the parabola $y = ax^2$ shifted so that its vertex moves from $O$ to $I$. Find the vertex first, draw the axis, then draw the two branches symmetric about the axis.`
    ),
    pitfall: T(
      r`Hoành độ đỉnh là $-\dfrac{b}{2a}$ (nhớ dấu trừ và dùng $b$ có dấu): với $y = x^2 - 3x + 2$ thì $b = -3$ nên hoành độ đỉnh là $\dfrac{3}{2}$.
Tung độ đỉnh có thể tính bằng $-\dfrac{\Delta}{4a}$ hoặc thay hoành độ đỉnh vào hàm số.
Để vẽ chính xác, lấy thêm điểm đối xứng với giao điểm của trục tung qua trục đối xứng.`,
      r`The x-coordinate of the vertex is $-\dfrac{b}{2a}$ (keep the minus sign and use the signed $b$): for $y = x^2 - 3x + 2$ we have $b = -3$, so the vertex has x-coordinate $\dfrac{3}{2}$.
The y-coordinate can be computed by $-\dfrac{\Delta}{4a}$ or by substituting the vertex x-coordinate into the function.
For an accurate graph, add the mirror image of the y-axis intersection across the axis of symmetry.`
    ),
  },
  {
    id: 'muc-3',
    pages: '15',
    canvas: 'monotone2',
    title: T('3. Sự biến thiên, giá trị lớn nhất – nhỏ nhất', '3. Increasing, decreasing, maximum and minimum values'),
    theory: [
      T(
        r`Từ đồ thị hàm số $y = ax^2 + bx + c$ ($a \ne 0$), ta suy ra tính chất của hàm số:`,
        r`From the graph of $y = ax^2 + bx + c$ ($a \ne 0$), we deduce the properties of the function:`
      ),
      T(
        r`Với $a > 0$: hàm số nghịch biến trên khoảng $\left(-\infty; -\dfrac{b}{2a}\right)$; đồng biến trên khoảng $\left(-\dfrac{b}{2a}; +\infty\right)$; $-\dfrac{\Delta}{4a}$ là giá trị nhỏ nhất của hàm số.`,
        r`For $a > 0$: the function is decreasing on $\left(-\infty; -\dfrac{b}{2a}\right)$; increasing on $\left(-\dfrac{b}{2a}; +\infty\right)$; $-\dfrac{\Delta}{4a}$ is the minimum value of the function.`
      ),
      T(
        r`Với $a < 0$: hàm số đồng biến trên khoảng $\left(-\infty; -\dfrac{b}{2a}\right)$; nghịch biến trên khoảng $\left(-\dfrac{b}{2a}; +\infty\right)$; $-\dfrac{\Delta}{4a}$ là giá trị lớn nhất của hàm số.`,
        r`For $a < 0$: the function is increasing on $\left(-\infty; -\dfrac{b}{2a}\right)$; decreasing on $\left(-\dfrac{b}{2a}; +\infty\right)$; $-\dfrac{\Delta}{4a}$ is the maximum value of the function.`
      ),
      T(
        r`Ví dụ 2: Parabol $y = -2x^2 - 2x + 4$ có $a = -2 < 0$, đỉnh $I\left(-\dfrac{1}{2}; \dfrac{9}{2}\right)$. Hàm số đồng biến trên $\left(-\infty; -\dfrac{1}{2}\right)$, nghịch biến trên $\left(-\dfrac{1}{2}; +\infty\right)$ và có giá trị lớn nhất bằng $\dfrac{9}{2}$ khi $x = -\dfrac{1}{2}$.`,
        r`Example 2: The parabola $y = -2x^2 - 2x + 4$ has $a = -2 < 0$ and vertex $I\left(-\dfrac{1}{2}; \dfrac{9}{2}\right)$. The function is increasing on $\left(-\infty; -\dfrac{1}{2}\right)$, decreasing on $\left(-\dfrac{1}{2}; +\infty\right)$, and has maximum value $\dfrac{9}{2}$ at $x = -\dfrac{1}{2}$.`
      ),
    ],
    simple: T(
      r`Đỉnh là “điểm đổi chiều”: hai bên đỉnh, hàm số biến thiên ngược nhau. Khi $a < 0$ đỉnh là điểm cao nhất (giá trị lớn nhất); khi $a > 0$ đỉnh là điểm thấp nhất (giá trị nhỏ nhất).`,
      r`The vertex is the “turning point”: on either side of it the function behaves oppositely. When $a < 0$ the vertex is the highest point (maximum value); when $a > 0$ it is the lowest point (minimum value).`
    ),
    pitfall: T(
      r`Khi $a < 0$, hàm số đồng biến ở bên TRÁI đỉnh (đồ thị đi lên rồi mới đi xuống).
Đừng nhầm: giá trị lớn nhất/nhỏ nhất là tung độ đỉnh $-\dfrac{\Delta}{4a}$, đạt tại $x = -\dfrac{b}{2a}$.`,
      r`When $a < 0$, the function is increasing on the LEFT of the vertex (the graph rises first, then falls).
Do not mix up: the maximum/minimum value is the y-coordinate of the vertex $-\dfrac{\Delta}{4a}$, reached at $x = -\dfrac{b}{2a}$.`
    ),
  },
  {
    id: 'muc-4',
    pages: '16–18',
    canvas: 'model',
    title: T('4. Mô hình toán học dùng hàm số bậc hai (Em có biết?)', '4. Mathematical models using quadratic functions (Did you know?)'),
    theory: [
      T(
        r`Chuyển động thẳng biến đổi đều: $x = x_0 + v_0 t + \dfrac{a t^2}{2}$, trong đó $x_0$ là toạ độ ban đầu, $v_0$ là vận tốc ban đầu, $a$ là gia tốc ($a$ cùng dấu với $v_0$ nếu nhanh dần đều, ngược dấu nếu chậm dần đều). Toạ độ $x(t)$ là hàm số bậc hai của thời gian $t$.`,
        r`Uniformly accelerated motion in a straight line: $x = x_0 + v_0 t + \dfrac{a t^2}{2}$, where $x_0$ is the initial position, $v_0$ the initial velocity, $a$ the acceleration ($a$ has the same sign as $v_0$ if speeding up, the opposite sign if slowing down). The position $x(t)$ is a quadratic function of time $t$.`
      ),
      T(
        r`Ném vật thẳng đứng (bỏ qua sức cản không khí): độ cao $y(t) = y_0 + v_0 t - \dfrac{1}{2} g t^2$, trong đó $y_0$ (m) là độ cao ban đầu, $v_0$ (m/s) là vận tốc ban đầu, $g \approx 9{,}8\text{ m/s}^2$. Rơi tự do từ độ cao $y_0$: $y(t) = y_0 - \dfrac{1}{2} g t^2$.`,
        r`Vertical throw (ignoring air resistance): the height is $y(t) = y_0 + v_0 t - \dfrac{1}{2} g t^2$, where $y_0$ (m) is the initial height, $v_0$ (m/s) the initial velocity, $g \approx 9.8\text{ m/s}^2$. Free fall from height $y_0$: $y(t) = y_0 - \dfrac{1}{2} g t^2$.`
      ),
      T(
        r`Ném xiên: vật ném từ độ cao $h$ (m) với vận tốc ban đầu $v_0$ (m/s) hợp với phương ngang góc $\alpha$ có quỹ đạo $$y = \dfrac{-g}{2v_0^2 \cos^2 \alpha}\, x^2 + x \tan \alpha + h,$$ trong đó $x$ (m) là khoảng cách theo phương ngang tính từ điểm ném, $y$ (m) là độ cao so với mặt đất, $g$ là gia tốc trọng trường. Vậy quỹ đạo của vật ném xiên là một parabol. Đường đi của quả bóng đá lên, đạn pháo, tia lửa hàn, tia nước đài phun... cũng có dạng parabol (Hình 6.16).`,
        r`Oblique throw: an object thrown from height $h$ (m) with initial speed $v_0$ (m/s) at angle $\alpha$ to the horizontal follows $$y = \dfrac{-g}{2v_0^2 \cos^2 \alpha}\, x^2 + x \tan \alpha + h,$$ where $x$ (m) is the horizontal distance from the throw point, $y$ (m) the height above the ground, and $g$ the gravitational acceleration. So the trajectory is a parabola. The path of a kicked ball, a cannon shell, welding sparks, fountain jets... are also parabolas (Figure 6.16).`
      ),
      T(
        r`Doanh thu bán hàng: $R = x \cdot n$ ($x$ là đơn giá, $n$ là số sản phẩm bán được). Nếu phương trình nhu cầu là bậc nhất $n = a - bx$ ($a, b$ dương) thì doanh thu là hàm số bậc hai của đơn giá: $$R(x) = xn = x(a - bx) = ax - bx^2.$$ Khi đó người ta thường tìm giá bán $x$ để doanh thu đạt cực đại, hoặc để doanh thu vượt một mức nào đó.`,
        r`Sales revenue: $R = x \cdot n$ ($x$ is the unit price, $n$ the number of items sold). If the demand equation is linear $n = a - bx$ ($a, b$ positive), the revenue is a quadratic function of the unit price: $$R(x) = xn = x(a - bx) = ax - bx^2.$$ People then usually look for the price $x$ that maximizes revenue, or makes revenue exceed a given level.`
      ),
    ],
    simple: T(
      r`Rất nhiều hiện tượng (vật rơi, quả bóng bay, tia nước, doanh thu) đều cho ra công thức bậc hai, nên tìm đỉnh parabol chính là tìm giá trị lớn nhất hoặc nhỏ nhất cần thiết.`,
      r`Many phenomena (falling objects, flying balls, water jets, revenue) give quadratic formulas, so finding the vertex of the parabola means finding the needed maximum or minimum value.`
    ),
    pitfall: T(
      r`Khi biến $x$ bị giới hạn (ví dụ $0 < x < 10$), phải kiểm tra hoành độ đỉnh có nằm trong khoảng đó không rồi mới kết luận giá trị lớn nhất.
Chú ý đơn vị (mét, giây, nghìn đồng) và tên biến trong từng công thức: $a, b$ ở mô hình doanh thu không phải hệ số của hàm số bậc hai tổng quát.`,
      r`When the variable $x$ is restricted (for example $0 < x < 10$), check that the x-coordinate of the vertex lies in that interval before concluding the maximum.
Mind the units (meters, seconds, thousand dong) and variable names: $a, b$ in the revenue model are not the coefficients of the general quadratic.`
    ),
  },
];

// ---------------------------------------------------------------------
// 3. BẢNG CÔNG THỨC CẦN NHỚ (hiện ở đầu Tab 1 và ngăn trượt "Công thức cần nhớ")
// ---------------------------------------------------------------------
export const FORMULA_SHEET = [
  {
    group: T('Khái niệm', 'Concepts'),
    rows: [
      {
        name: T('Hàm số bậc hai', 'Quadratic function'),
        tex: T(r`y = ax^2 + bx + c \quad (a \ne 0)`, r`y = ax^2 + bx + c \quad (a \ne 0)`),
        note: T(r`Tập xác định $D = \mathbb{R}$.`, r`Domain $D = \mathbb{R}$.`),
      },
      {
        name: T('Biệt thức', 'Discriminant'),
        tex: T(r`\Delta = b^2 - 4ac`, r`\Delta = b^2 - 4ac`),
        note: T(r`Đọc là “đen-ta”.`, r`Read “delta”.`),
      },
      {
        name: T('Dạng biến đổi', 'Completed-square form'),
        tex: T(r`y = a\left(x + \dfrac{b}{2a}\right)^2 - \dfrac{\Delta}{4a}`, r`y = a\left(x + \dfrac{b}{2a}\right)^2 - \dfrac{\Delta}{4a}`),
        note: T(r`Dùng để tìm đỉnh và giá trị lớn nhất/nhỏ nhất.`, r`Used to find the vertex and the max/min value.`),
      },
    ],
  },
  {
    group: T('Parabol', 'The parabola'),
    rows: [
      {
        name: T('Đỉnh', 'Vertex'),
        tex: T(r`I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)`, r`I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)`),
        note: T(r`$a > 0$: điểm thấp nhất; $a < 0$: điểm cao nhất.`, r`$a > 0$: lowest point; $a < 0$: highest point.`),
      },
      {
        name: T('Trục đối xứng', 'Axis of symmetry'),
        tex: T(r`x = -\dfrac{b}{2a}`, r`x = -\dfrac{b}{2a}`),
        note: T(r`Hai điểm đối xứng qua trục có cùng tung độ.`, r`Points symmetric about the axis have equal y-coordinates.`),
      },
      {
        name: T('Bề lõm', 'Direction of opening'),
        tex: T(r`a > 0 \Rightarrow \text{lên};\quad a < 0 \Rightarrow \text{xuống}`, r`a > 0 \Rightarrow \text{up};\quad a < 0 \Rightarrow \text{down}`),
        note: T(r`Parabol quay bề lõm lên trên hay xuống dưới.`, r`Whether the parabola opens upward or downward.`),
      },
      {
        name: T('Giao điểm với trục toạ độ', 'Intercepts'),
        tex: T(r`Oy: (0; c);\quad Ox: ax^2 + bx + c = 0`, r`Oy: (0; c);\quad Ox: ax^2 + bx + c = 0`),
        note: T(
          r`Ôn lớp 9: $\Delta > 0$ cắt $Ox$ tại hai điểm $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$; $\Delta = 0$ tiếp xúc; $\Delta < 0$ không cắt.`,
          r`Review from Grade 9: $\Delta > 0$ gives two points $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$; $\Delta = 0$ touches the axis; $\Delta < 0$ no intersection.`
        ),
      },
    ],
  },
  {
    group: T('Sự biến thiên và giá trị lớn nhất – nhỏ nhất', 'Monotonicity and extreme values'),
    rows: [
      {
        name: T(r`Với $a > 0$`, r`For $a > 0$`),
        tex: T(
          r`\begin{cases} \text{nghịch biến trên } \left(-\infty; -\dfrac{b}{2a}\right) \\ \text{đồng biến trên } \left(-\dfrac{b}{2a}; +\infty\right) \\ y_{\min} = -\dfrac{\Delta}{4a} \end{cases}`,
          r`\begin{cases} \text{decreasing on } \left(-\infty; -\dfrac{b}{2a}\right) \\ \text{increasing on } \left(-\dfrac{b}{2a}; +\infty\right) \\ y_{\min} = -\dfrac{\Delta}{4a} \end{cases}`
        ),
        note: T(r`Giá trị nhỏ nhất đạt tại $x = -\dfrac{b}{2a}$.`, r`Minimum reached at $x = -\dfrac{b}{2a}$.`),
      },
      {
        name: T(r`Với $a < 0$`, r`For $a < 0$`),
        tex: T(
          r`\begin{cases} \text{đồng biến trên } \left(-\infty; -\dfrac{b}{2a}\right) \\ \text{nghịch biến trên } \left(-\dfrac{b}{2a}; +\infty\right) \\ y_{\max} = -\dfrac{\Delta}{4a} \end{cases}`,
          r`\begin{cases} \text{increasing on } \left(-\infty; -\dfrac{b}{2a}\right) \\ \text{decreasing on } \left(-\dfrac{b}{2a}; +\infty\right) \\ y_{\max} = -\dfrac{\Delta}{4a} \end{cases}`
        ),
        note: T(r`Giá trị lớn nhất đạt tại $x = -\dfrac{b}{2a}$.`, r`Maximum reached at $x = -\dfrac{b}{2a}$.`),
      },
    ],
  },
  {
    group: T('Vẽ parabol – 4 bước', 'Drawing a parabola – 4 steps'),
    rows: [
      {
        name: T('Quy trình', 'Procedure'),
        tex: T(
          r`\text{Đỉnh } I \to \text{Trục } x = -\dfrac{b}{2a} \to \text{Giao điểm \& điểm đặc biệt} \to \text{Vẽ}`,
          r`\text{Vertex } I \to \text{Axis } x = -\dfrac{b}{2a} \to \text{Intercepts \& key points} \to \text{Draw}`
        ),
        note: T(r`Lấy thêm điểm đối xứng với giao điểm trục tung.`, r`Add the mirror image of the y-axis intercept.`),
      },
    ],
  },
  {
    group: T('Lập công thức hàm số bậc hai (Bài tập 6.9, 6.10)', 'Finding a quadratic formula (Exercises 6.9, 6.10)'),
    rows: [
      {
        name: T('Biết đỉnh $I(h; k)$', 'Given vertex $I(h; k)$'),
        tex: T(r`y = a(x - h)^2 + k`, r`y = a(x - h)^2 + k`),
        note: T(r`Gợi ý của SGK (Bài 6.10); dùng thêm một điểm để tìm $a$.`, r`Textbook hint (Exercise 6.10); use one more point to find $a$.`),
      },
      {
        name: T('Đi qua 3 điểm / biết tính chất', 'Through 3 points / given properties'),
        tex: T(r`\text{Thay toạ độ điểm vào } y = ax^2 + bx + c \Rightarrow \text{hệ phương trình}`, r`\text{Substitute the points into } y = ax^2 + bx + c \Rightarrow \text{a system}`),
        note: T(r`Trục đối xứng cho $-\dfrac{b}{2a}$; đỉnh cho cả hoành độ và tung độ.`, r`The axis gives $-\dfrac{b}{2a}$; the vertex gives both coordinates.`),
      },
    ],
  },
  {
    group: T('Mô hình thực tế', 'Real-life models'),
    rows: [
      {
        name: T('Rơi tự do / ném thẳng đứng', 'Free fall / vertical throw'),
        tex: T(r`y(t) = y_0 + v_0 t - \dfrac{1}{2}gt^2`, r`y(t) = y_0 + v_0 t - \dfrac{1}{2}gt^2`),
        note: T(r`$g \approx 9{,}8\text{ m/s}^2$; rơi tự do khi $v_0 = 0$.`, r`$g \approx 9.8\text{ m/s}^2$; free fall when $v_0 = 0$.`),
      },
      {
        name: T('Chuyển động biến đổi đều', 'Uniformly accelerated motion'),
        tex: T(r`x = x_0 + v_0 t + \dfrac{at^2}{2}`, r`x = x_0 + v_0 t + \dfrac{at^2}{2}`),
        note: T(r`Toạ độ là hàm bậc hai của $t$.`, r`Position is a quadratic function of $t$.`),
      },
      {
        name: T('Ném xiên', 'Oblique throw'),
        tex: T(r`y = \dfrac{-g}{2v_0^2\cos^2\alpha}x^2 + x\tan\alpha + h`, r`y = \dfrac{-g}{2v_0^2\cos^2\alpha}x^2 + x\tan\alpha + h`),
        note: T(r`Quỹ đạo là parabol.`, r`The trajectory is a parabola.`),
      },
      {
        name: T('Doanh thu', 'Revenue'),
        tex: T(r`R(x) = x(a - bx) = ax - bx^2`, r`R(x) = x(a - bx) = ax - bx^2`),
        note: T(r`$x$ là đơn giá, $n = a - bx$ là số sản phẩm bán được.`, r`$x$ is the unit price, $n = a - bx$ is the number sold.`),
      },
    ],
  },
];

// ---------------------------------------------------------------------
// 4. BẢNG TRA TỪ VỰNG (chỉ hiện ở chế độ English).
//    HIỂN THỊ DẠNG DANH SÁCH THẺ (mỗi từ một thẻ, 6 mục xếp dọc), KHÔNG kẻ bảng nhiều cột.
//    ipa: phiên âm Anh–Mỹ (không dùng ký tự tổ hợp) · viRead: cách đọc "bồi" · cat: nhóm lọc
// ---------------------------------------------------------------------
export type GlossaryEntry = {
  term: string; ipa: string; viRead: string; vi: string;
  cat: 'core' | 'quad' | 'graph' | 'monotone' | 'model';
  example: string; exampleVi: string;
};
export const GLOSSARY: GlossaryEntry[] = [
  { term: 'function', ipa: '/ˈfʌŋkʃən/', viRead: 'phăng-sần', vi: 'hàm số', cat: 'core', example: 'y is a function of x.', exampleVi: 'y là hàm số của x.' },
  { term: 'variable', ipa: '/ˈvɛriəbəl/', viRead: 've-ri-ờ-bồ', vi: 'biến số', cat: 'core', example: 'x is the variable.', exampleVi: 'x là biến số.' },
  { term: 'coefficient', ipa: '/ˌkoʊəˈfɪʃənt/', viRead: 'cô-ờ-phi-sần-t', vi: 'hệ số', cat: 'core', example: 'The coefficient a must not be zero.', exampleVi: 'Hệ số a không được bằng 0.' },
  { term: 'constant', ipa: '/ˈkɑnstənt/', viRead: 'khan-xờn-t', vi: 'hằng số', cat: 'core', example: 'a, b and c are constants.', exampleVi: 'a, b, c là các hằng số.' },
  { term: 'domain', ipa: '/doʊˈmeɪn/', viRead: 'đô-mên', vi: 'tập xác định', cat: 'core', example: 'The domain is the set of real numbers.', exampleVi: 'Tập xác định là tập số thực.' },
  { term: 'range', ipa: '/reɪndʒ/', viRead: 'rên-ch', vi: 'tập giá trị', cat: 'core', example: 'Find the range of the function.', exampleVi: 'Tìm tập giá trị của hàm số.' },
  { term: 'real numbers', ipa: '/ˈriəl ˈnʌmbərz/', viRead: 'ri-ồ nam-bơz', vi: 'số thực', cat: 'core', example: 'The domain is the set of real numbers.', exampleVi: 'Tập xác định là tập số thực.' },
  { term: 'interval', ipa: '/ˈɪntərvəl/', viRead: 'in-tơ-vồ', vi: 'khoảng', cat: 'core', example: 'The function is increasing on this interval.', exampleVi: 'Hàm số đồng biến trên khoảng này.' },
  { term: 'formula', ipa: '/ˈfɔrmjələ/', viRead: 'pho-mia-lờ', vi: 'công thức', cat: 'core', example: 'Write the formula of the function.', exampleVi: 'Viết công thức của hàm số.' },
  { term: 'quadratic function', ipa: '/kwɑˈdrætɪk ˈfʌŋkʃən/', viRead: 'quá-đrát-tích phăng-sần', vi: 'hàm số bậc hai', cat: 'quad', example: 'This is a quadratic function.', exampleVi: 'Đây là một hàm số bậc hai.' },
  { term: 'discriminant', ipa: '/dɪˈskrɪmənənt/', viRead: 'đi-xcrim-mi-nần-t', vi: 'biệt thức delta', cat: 'quad', example: 'The discriminant is b squared minus four a c.', exampleVi: 'Biệt thức là b bình phương trừ 4ac.' },
  { term: 'expand', ipa: '/ɪkˈspænd/', viRead: 'ích-xpan-đ', vi: 'khai triển', cat: 'quad', example: 'Expand the product first.', exampleVi: 'Hãy khai triển tích trước.' },
  { term: 'complete the square', ipa: '/kəmˈplit ðə skwɛr/', viRead: 'cầm-p-lít thờ x-quê', vi: 'biến đổi về bình phương đủ', cat: 'quad', example: 'We complete the square to find the vertex.', exampleVi: 'Ta biến đổi về bình phương đủ để tìm đỉnh.' },
  { term: 'table of values', ipa: '/ˈteɪbəl əv ˈvæljuz/', viRead: 'tê-bồ ơv ván-liu-z', vi: 'bảng giá trị', cat: 'quad', example: 'Complete the table of values.', exampleVi: 'Hoàn thành bảng giá trị.' },
  { term: 'graph', ipa: '/ɡræf/', viRead: 'gờ-ráp', vi: 'đồ thị', cat: 'graph', example: 'Draw the graph of the function.', exampleVi: 'Vẽ đồ thị của hàm số.' },
  { term: 'parabola', ipa: '/pəˈræbələ/', viRead: 'pờ-ráp-bồ-lờ', vi: 'parabol', cat: 'graph', example: 'The graph is a parabola.', exampleVi: 'Đồ thị là một parabol.' },
  { term: 'vertex', ipa: '/ˈvɜrtɛks/', viRead: 'vớ-téc-x', vi: 'đỉnh', cat: 'graph', example: 'Find the vertex of the parabola.', exampleVi: 'Tìm đỉnh của parabol.' },
  { term: 'axis of symmetry', ipa: '/ˈæksɪs əv ˈsɪmətri/', viRead: 'ác-xi-x ơv xim-mi-tri', vi: 'trục đối xứng', cat: 'graph', example: 'The axis of symmetry is the line x equals one.', exampleVi: 'Trục đối xứng là đường thẳng x = 1.' },
  { term: 'symmetric', ipa: '/sɪˈmɛtrɪk/', viRead: 'xi-mét-trích', vi: 'đối xứng', cat: 'graph', example: 'The two points are symmetric about the axis.', exampleVi: 'Hai điểm đối xứng nhau qua trục.' },
  { term: 'opens upward', ipa: '/ˈoʊpənz ˈʌpwərd/', viRead: 'ô-pần-z ấp-uợt', vi: 'quay bề lõm lên trên', cat: 'graph', example: 'If a is positive, the parabola opens upward.', exampleVi: 'Nếu a dương, parabol quay bề lõm lên trên.' },
  { term: 'opens downward', ipa: '/ˈoʊpənz ˈdaʊnwərd/', viRead: 'ô-pần-z đao-n-uợt', vi: 'quay bề lõm xuống dưới', cat: 'graph', example: 'If a is negative, the parabola opens downward.', exampleVi: 'Nếu a âm, parabol quay bề lõm xuống dưới.' },
  { term: 'y-intercept', ipa: '/ˈwaɪ ˈɪntərsɛpt/', viRead: 'oai in-tơ-xép-t', vi: 'giao điểm với trục tung', cat: 'graph', example: 'The y-intercept is the point zero, c.', exampleVi: 'Giao điểm với trục tung là điểm (0; c).' },
  { term: 'x-intercept', ipa: '/ˈɛks ˈɪntərsɛpt/', viRead: 'ếch-x in-tơ-xép-t', vi: 'giao điểm với trục hoành', cat: 'graph', example: 'Find the x-intercepts by solving the equation.', exampleVi: 'Tìm giao điểm với trục hoành bằng cách giải phương trình.' },
  { term: 'intersect', ipa: '/ˌɪntərˈsɛkt/', viRead: 'in-tơ-xéc-t', vi: 'cắt nhau', cat: 'graph', example: 'The parabola intersects the x-axis at two points.', exampleVi: 'Parabol cắt trục hoành tại hai điểm.' },
  { term: 'plot', ipa: '/plɑt/', viRead: 'p-lát', vi: 'đánh dấu / vẽ điểm', cat: 'graph', example: 'Plot the points on the plane.', exampleVi: 'Đánh dấu các điểm trên mặt phẳng.' },
  { term: 'translate', ipa: '/ˈtrænzleɪt/', viRead: 'trăn-z-lêt', vi: 'tịnh tiến / dịch chuyển', cat: 'graph', example: 'Translate the parabola by a vector.', exampleVi: 'Dịch chuyển parabol theo một vectơ.' },
  { term: 'vector', ipa: '/ˈvɛktər/', viRead: 'véc-tơ', vi: 'vectơ', cat: 'graph', example: 'The vector O I moves the vertex.', exampleVi: 'Vectơ OI dịch chuyển đỉnh.' },
  { term: 'increasing', ipa: '/ɪnˈkrisɪŋ/', viRead: 'in-cri-xing', vi: 'đồng biến', cat: 'monotone', example: 'The function is increasing on this interval.', exampleVi: 'Hàm số đồng biến trên khoảng này.' },
  { term: 'decreasing', ipa: '/dɪˈkrisɪŋ/', viRead: 'đi-cri-xing', vi: 'nghịch biến', cat: 'monotone', example: 'The function is decreasing on this interval.', exampleVi: 'Hàm số nghịch biến trên khoảng này.' },
  { term: 'maximum value', ipa: '/ˈmæksɪməm ˈvælju/', viRead: 'mác-xi-mầm ván-liu', vi: 'giá trị lớn nhất', cat: 'monotone', example: 'The maximum value is nine halves.', exampleVi: 'Giá trị lớn nhất là 9/2.' },
  { term: 'minimum value', ipa: '/ˈmɪnɪməm ˈvælju/', viRead: 'mi-ni-mầm ván-liu', vi: 'giá trị nhỏ nhất', cat: 'monotone', example: 'The minimum value is attained at the vertex.', exampleVi: 'Giá trị nhỏ nhất đạt tại đỉnh.' },
  { term: 'highest point', ipa: '/ˈhaɪəst pɔɪnt/', viRead: 'hai-ì-xt poỉnt', vi: 'điểm cao nhất', cat: 'monotone', example: 'The vertex is the highest point of the graph.', exampleVi: 'Đỉnh là điểm cao nhất của đồ thị.' },
  { term: 'lowest point', ipa: '/ˈloʊɪst pɔɪnt/', viRead: 'lô-ì-xt poỉnt', vi: 'điểm thấp nhất', cat: 'monotone', example: 'The vertex is the lowest point of the graph.', exampleVi: 'Đỉnh là điểm thấp nhất của đồ thị.' },
  { term: 'free fall', ipa: '/fri fɔl/', viRead: 'phri phô', vi: 'rơi tự do', cat: 'model', example: 'A marble is in free fall.', exampleVi: 'Viên bi đang rơi tự do.' },
  { term: 'gravity', ipa: '/ˈɡrævəti/', viRead: 'gờ-ráv-vi-ti', vi: 'trọng lực', cat: 'model', example: 'Gravity pulls the object down.', exampleVi: 'Trọng lực kéo vật xuống.' },
  { term: 'acceleration', ipa: '/əkˌsɛləˈreɪʃən/', viRead: 'ặc-xe-lờ-rây-sần', vi: 'gia tốc', cat: 'model', example: 'The acceleration is nine point eight meters per second squared.', exampleVi: 'Gia tốc là 9,8 m/s².' },
  { term: 'initial velocity', ipa: '/ɪˈnɪʃəl vəˈlɑsəti/', viRead: 'i-ni-sồ vờ-la-xờ-ti', vi: 'vận tốc ban đầu', cat: 'model', example: 'The initial velocity is v zero.', exampleVi: 'Vận tốc ban đầu là v0.' },
  { term: 'trajectory', ipa: '/trəˈdʒɛktəri/', viRead: 'trờ-chéc-tờ-ri', vi: 'quỹ đạo', cat: 'model', example: 'The trajectory of the ball is a parabola.', exampleVi: 'Quỹ đạo của quả bóng là một parabol.' },
  { term: 'horizontal range', ipa: '/ˌhɔrəˈzɑntəl reɪndʒ/', viRead: 'ho-rờ-zan-tồ rên-ch', vi: 'tầm xa', cat: 'model', example: 'Find the horizontal range of the projectile.', exampleVi: 'Tính tầm xa của vật bị ném.' },
  { term: 'height', ipa: '/haɪt/', viRead: 'hai-t', vi: 'chiều cao / độ cao', cat: 'model', example: 'Find the maximum height.', exampleVi: 'Tìm độ cao lớn nhất.' },
  { term: 'arch', ipa: '/ɑrtʃ/', viRead: 'a-ch', vi: 'vòm / cổng vòm', cat: 'model', example: 'The gate has the shape of an arch.', exampleVi: 'Cổng có dạng một vòm.' },
  { term: 'tower', ipa: '/ˈtaʊər/', viRead: 'tau-ờ', vi: 'tháp / trụ tháp', cat: 'model', example: 'The bridge tower is a parabola.', exampleVi: 'Trụ tháp cầu có dạng parabol.' },
  { term: 'revenue', ipa: '/ˈrɛvənu/', viRead: 'rê-vờ-nu', vi: 'doanh thu', cat: 'model', example: 'Revenue equals price times quantity.', exampleVi: 'Doanh thu bằng giá nhân số lượng.' },
  { term: 'unit price', ipa: '/ˈjunɪt praɪs/', viRead: 'diu-nít prai-x', vi: 'đơn giá', cat: 'model', example: 'Let x be the unit price.', exampleVi: 'Gọi x là đơn giá.' },
  { term: 'demand', ipa: '/dɪˈmænd/', viRead: 'đi-man-đ', vi: 'nhu cầu', cat: 'model', example: 'The demand equation is linear.', exampleVi: 'Phương trình nhu cầu là bậc nhất.' },
];

// Cách đọc công thức bằng tiếng Anh. HIỂN THỊ DẠNG DANH SÁCH THẺ (công thức, câu đọc, gợi ý tiếng Việt, nút Nghe, nút Đọc kiểm tra)
export const FORMULA_READING = [
  { tex: r`y = ax^2 + bx + c`, say: 'y equals a x squared plus b x plus c', vi: 'y bằng a x bình phương cộng b x cộng c' },
  { tex: r`\Delta = b^2 - 4ac`, say: 'delta equals b squared minus four a c', vi: 'đen-ta bằng b bình phương trừ 4ac' },
  { tex: r`I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)`, say: 'the vertex I has coordinates negative b over two a, and negative delta over four a', vi: 'đỉnh I có toạ độ (−b/2a ; −Δ/4a)' },
  { tex: r`x = -\dfrac{b}{2a}`, say: 'the axis of symmetry is x equals negative b over two a', vi: 'trục đối xứng là x = −b/2a' },
  { tex: r`S(x) = -2x^2 + 20x`, say: 'S of x equals negative two x squared plus twenty x', vi: 'S(x) = −2x² + 20x' },
  { tex: r`y = -2(x - 5)^2 + 50`, say: 'y equals negative two times the quantity x minus five squared, plus fifty', vi: 'y = −2(x − 5)² + 50' },
  { tex: r`y = a(x - h)^2 + k`, say: 'y equals a times the quantity x minus h squared, plus k', vi: 'y = a(x − h)² + k' },
  { tex: r`R(x) = ax - bx^2`, say: 'R of x equals a x minus b x squared', vi: 'R(x) = ax − bx²' },
  { tex: r`\left(-\infty; -\dfrac{1}{2}\right)`, say: 'the open interval from minus infinity to negative one half', vi: 'khoảng từ âm vô cực đến −1/2' },
];

// ---------------------------------------------------------------------
// 5. SGK TƯƠNG TÁC (Tab 3) – theo đúng thứ tự trang 11 → 17 (trang 18 chỉ có phần Em có biết, nằm ở Lý thuyết mục 4)
//    pageEnd: có khi bài kéo sang trang kế (hiển thị "Trang 12–13")
//    hint: mỗi DÒNG là một bước gợi ý (hiện lần lượt) · solution: mỗi dòng là một bước/ý
//    teacherNote: ghi chú cho giáo viên – KHÔNG hiển thị cho học sinh
// ---------------------------------------------------------------------
export type SgkItem = {
  id: string; page: number; pageEnd?: number; sectionId: string;
  kind: 'khoi-dong' | 'hd' | 'vd' | 'lt' | 'vdung' | 'bt' | 'cau-hoi';
  name: Bi; level: Level; problem: Bi; hint: Bi; solution: Bi;
  plots?: Plot[]; teacherNote?: string;
};

export const SGK_ITEMS: SgkItem[] = [
  // ---------------- TRANG 11 ----------------
  {
    id: 'mo-dau', page: 11, sectionId: 'muc-1', kind: 'khoi-dong', level: 'basic',
    name: T('Mở đầu (bác Việt rào vườn)', 'Opening (Mr. Viet’s garden)'),
    problem: LESSON_META.openingQuestion,
    hint: T(
      r`Vẽ hình: hai cạnh vuông góc với tường có độ dài $x$, cạnh còn lại song song với tường.
Tổng chiều dài ba cạnh bằng $20\text{ m}$.
Diện tích $=$ (cạnh vuông góc với tường) $\times$ (cạnh song song với tường). Hàm diện tích này sẽ được lập ở HĐ1.`,
      r`Draw a picture: two sides perpendicular to the wall have length $x$, the remaining side is parallel to the wall.
The total length of the three sides is $20\text{ m}$.
Area $=$ (side perpendicular to the wall) $\times$ (side parallel to the wall). This area function is set up in Activity 1.`
    ),
    solution: T(
      r`Gọi $x$ (m) là khoảng cách từ cột góc đến bờ tường thì cạnh song song với tường dài $20 - 2x$ và diện tích $S(x) = -2x^2 + 20x$ (HĐ1).
Biến đổi $S(x) = -2(x - 5)^2 + 50 \le 50$ (HĐ2c): diện tích lớn nhất bằng $50\text{ m}^2$ khi $x = 5$.
Vậy hai cột góc cần cắm cách bờ tường $5\text{ m}$.`,
      r`Let $x$ (m) be the distance from a corner post to the wall. The side parallel to the wall is $20 - 2x$ long and the area is $S(x) = -2x^2 + 20x$ (Activity 1).
Transforming $S(x) = -2(x - 5)^2 + 50 \le 50$ (Activity 2c): the largest area is $50\text{ m}^2$ at $x = 5$.
So the two corner posts should be $5\text{ m}$ from the wall.`
    ),
  },
  {
    id: 'hd1', page: 11, sectionId: 'muc-1', kind: 'hd', level: 'basic',
    name: T('HĐ1', 'Activity 1'),
    problem: T(
      r`Xét bài toán rào vườn ở tình huống mở đầu. Gọi $x$ mét ($0 < x < 10$) là khoảng cách từ điểm cắm cọc đến bờ tường (H.6.8). Hãy tính theo $x$:
a) Độ dài cạnh $PQ$ của mảnh đất.
b) Diện tích $S(x)$ của mảnh đất được rào chắn.`,
      r`Consider the fencing problem of the opening situation. Let $x$ meters ($0 < x < 10$) be the distance from a post to the wall (Fig. 6.8). Express in terms of $x$:
a) The length of side $PQ$ of the plot.
b) The area $S(x)$ of the fenced plot.`
    ),
    hint: T(
      r`Tấm lưới dài $20\text{ m}$ rào ba mặt: hai mặt có độ dài $x$ và mặt $PQ$.
$PQ = 20 - $ (tổng hai mặt còn lại).
Diện tích hình chữ nhật $=$ chiều rộng $\times$ chiều dài.`,
      r`The $20\text{ m}$ mesh fences three sides: two sides of length $x$ and side $PQ$.
$PQ = 20 - $ (sum of the other two sides).
Area of a rectangle $=$ width $\times$ length.`
    ),
    solution: T(
      r`a) $PQ = 20 - 2x$ (m).
b) $S(x) = x \cdot PQ = x(20 - 2x) = -2x^2 + 20x$ ($\text{m}^2$).
Đây là một hàm số cho bởi công thức và gọi là một hàm số bậc hai của biến số $x$.`,
      r`a) $PQ = 20 - 2x$ (m).
b) $S(x) = x \cdot PQ = x(20 - 2x) = -2x^2 + 20x$ ($\text{m}^2$).
This is a function given by a formula and is called a quadratic function of the variable $x$.`
    ),
  },

  // ---------------- TRANG 12 ----------------
  {
    id: 'cau-hoi', page: 12, sectionId: 'muc-1', kind: 'cau-hoi', level: 'basic',
    name: T('Câu hỏi nhanh (trang 12)', 'Quick question (page 12)'),
    problem: T(
      r`Hàm số nào dưới đây là hàm số bậc hai?
A. $y = x^4 + 3x^2 + 2$.  B. $y = \dfrac{1}{x^2}$.  C. $y = -3x^2 + 1$.  D. $y = 3\left(\dfrac{1}{x}\right)^2 + 3\dfrac{1}{x} - 1$.`,
      r`Which of the following is a quadratic function?
A. $y = x^4 + 3x^2 + 2$.  B. $y = \dfrac{1}{x^2}$.  C. $y = -3x^2 + 1$.  D. $y = 3\left(\dfrac{1}{x}\right)^2 + 3\dfrac{1}{x} - 1$.`
    ),
    hint: T(
      r`Hàm số bậc hai có dạng $ax^2 + bx + c$ với $a \ne 0$ và $x$ chỉ xuất hiện ở mũ $2$, mũ $1$ hoặc không xuất hiện.
Loại các hàm có $x^4$ hoặc có $x$ ở mẫu số.`,
      r`A quadratic function has the form $ax^2 + bx + c$ with $a \ne 0$, and $x$ appears only to the power $2$, the power $1$ or not at all.
Rule out functions with $x^4$ or with $x$ in a denominator.`
    ),
    solution: T(
      r`A: có $x^4$ ⇒ không phải.
B: $y = \dfrac{1}{x^2}$ có $x$ ở mẫu ⇒ không phải.
C: $y = -3x^2 + 1$ có $a = -3 \ne 0$, $b = 0$, $c = 1$ ⇒ là hàm số bậc hai.
D: $y = \dfrac{3}{x^2} + \dfrac{3}{x} - 1$ có $x$ ở mẫu ⇒ không phải.
Đáp án: C.`,
      r`A: contains $x^4$ ⇒ no.
B: $y = \dfrac{1}{x^2}$ has $x$ in the denominator ⇒ no.
C: $y = -3x^2 + 1$ has $a = -3 \ne 0$, $b = 0$, $c = 1$ ⇒ a quadratic function.
D: $y = \dfrac{3}{x^2} + \dfrac{3}{x} - 1$ has $x$ in denominators ⇒ no.
Answer: C.`
    ),
  },
  {
    id: 'vd1', page: 12, sectionId: 'muc-1', kind: 'vd', level: 'basic',
    name: T('Ví dụ 1', 'Example 1'),
    problem: T(
      r`Xét hàm số bậc hai $y = -2x^2 + 20x$. Thay dấu “?” bằng các số thích hợp để hoàn thành bảng giá trị sau của hàm số.
| $x$ | $0$ | $2$ | $4$ | $5$ | $6$ | $8$ | $10$ |
| $y$ | ? | ? | ? | ? | ? | ? | ? |`,
      r`Consider the quadratic function $y = -2x^2 + 20x$. Replace each “?” with a suitable number to complete the table of values of the function.
| $x$ | $0$ | $2$ | $4$ | $5$ | $6$ | $8$ | $10$ |
| $y$ | ? | ? | ? | ? | ? | ? | ? |`
    ),
    hint: T(
      r`Thay lần lượt từng giá trị $x$ vào công thức $y = -2x^2 + 20x$.
Ví dụ $x = 2$: $y = -2 \cdot 4 + 40$.`,
      r`Substitute each $x$ in turn into $y = -2x^2 + 20x$.
For example $x = 2$: $y = -2 \cdot 4 + 40$.`
    ),
    solution: T(
      r`Thay các giá trị của $x$ vào công thức hàm số, ta được:
| $x$ | $0$ | $2$ | $4$ | $5$ | $6$ | $8$ | $10$ |
| $y$ | $0$ | $32$ | $48$ | $50$ | $48$ | $32$ | $0$ |
Nhận xét: các giá trị $y$ đối xứng quanh $x = 5$ (ví dụ $y(4) = y(6)$, $y(2) = y(8)$).`,
      r`Substituting the values of $x$ into the formula, we get:
| $x$ | $0$ | $2$ | $4$ | $5$ | $6$ | $8$ | $10$ |
| $y$ | $0$ | $32$ | $48$ | $50$ | $48$ | $32$ | $0$ |
Remark: the $y$ values are symmetric about $x = 5$ (for example $y(4) = y(6)$, $y(2) = y(8)$).`
    ),
  },
  {
    id: 'lt1', page: 12, sectionId: 'muc-1', kind: 'lt', level: 'basic',
    name: T('Luyện tập 1', 'Practice 1'),
    problem: T(
      r`Cho hàm số $y = (x - 1)(2 - 3x)$.
a) Hàm số đã cho có phải là hàm số bậc hai không? Nếu có, hãy xác định các hệ số $a, b, c$ của nó.
b) Thay dấu “?” bằng các số thích hợp để hoàn thành bảng giá trị sau của hàm số đã cho.
| $x$ | $-2$ | $-1$ | $0$ | $1$ |
| $y$ | ? | ? | ? | ? |`,
      r`Given the function $y = (x - 1)(2 - 3x)$.
a) Is it a quadratic function? If so, find its coefficients $a, b, c$.
b) Replace each “?” with a suitable number to complete the table of values.
| $x$ | $-2$ | $-1$ | $0$ | $1$ |
| $y$ | ? | ? | ? | ? |`
    ),
    hint: T(
      r`Khai triển tích $(x - 1)(2 - 3x)$ để đưa về dạng $ax^2 + bx + c$.
So sánh với dạng tổng quát để đọc $a, b, c$ và kiểm tra $a \ne 0$.
Câu b): có thể thay vào công thức đã khai triển hoặc vào dạng tích.`,
      r`Expand the product $(x - 1)(2 - 3x)$ into the form $ax^2 + bx + c$.
Compare with the general form to read $a, b, c$ and check $a \ne 0$.
Part b): substitute into either the expanded form or the product form.`
    ),
    solution: T(
      r`a) $y = (x - 1)(2 - 3x) = 2x - 3x^2 - 2 + 3x = -3x^2 + 5x - 2$.
Đây là hàm số bậc hai với $a = -3$, $b = 5$, $c = -2$.
b) $x = -2$: $y = (-3)(8) = -24$. $x = -1$: $y = (-2)(5) = -10$. $x = 0$: $y = (-1)(2) = -2$. $x = 1$: $y = 0$.
| $x$ | $-2$ | $-1$ | $0$ | $1$ |
| $y$ | $-24$ | $-10$ | $-2$ | $0$ |`,
      r`a) $y = (x - 1)(2 - 3x) = 2x - 3x^2 - 2 + 3x = -3x^2 + 5x - 2$.
This is a quadratic function with $a = -3$, $b = 5$, $c = -2$.
b) $x = -2$: $y = (-3)(8) = -24$. $x = -1$: $y = (-2)(5) = -10$. $x = 0$: $y = (-1)(2) = -2$. $x = 1$: $y = 0$.
| $x$ | $-2$ | $-1$ | $0$ | $1$ |
| $y$ | $-24$ | $-10$ | $-2$ | $0$ |`
    ),
  },
  {
    id: 'vdung1', page: 12, sectionId: 'muc-1', kind: 'vdung', level: 'standard',
    name: T('Vận dụng 1', 'Application 1'),
    problem: T(
      r`Một viên bi rơi tự do từ độ cao $19{,}6\text{ m}$ xuống mặt đất. Độ cao $h$ (mét) so với mặt đất của viên bi trong khi rơi phụ thuộc vào thời gian $t$ (giây) theo công thức $h = 19{,}6 - 4{,}9t^2$; $h, t \ge 0$.
a) Hỏi sau bao nhiêu giây kể từ khi rơi thì viên bi chạm đất?
b) Tìm tập xác định và tập giá trị của hàm số $h$.`,
      r`A marble falls freely from a height of $19.6\text{ m}$ to the ground. Its height $h$ (meters) above the ground while falling depends on time $t$ (seconds) by $h = 19.6 - 4.9t^2$; $h, t \ge 0$.
a) After how many seconds does the marble reach the ground?
b) Find the domain and the range of the function $h$.`
    ),
    hint: T(
      r`Chạm đất khi độ cao $h = 0$.
Điều kiện $h \ge 0$ cho giới hạn của $t$.
Tính $h$ tại hai đầu mút của $t$ để tìm tập giá trị.`,
      r`The marble touches the ground when the height is $h = 0$.
The condition $h \ge 0$ limits $t$.
Compute $h$ at both endpoints of $t$ to find the range.`
    ),
    solution: T(
      r`a) $h = 0 \iff 19{,}6 - 4{,}9t^2 = 0 \iff t^2 = 4 \iff t = 2$ (vì $t \ge 0$). Vậy sau $2$ giây viên bi chạm đất.
b) Cần $t \ge 0$ và $h \ge 0 \iff t^2 \le 4 \iff 0 \le t \le 2$. Tập xác định: $D = [0; 2]$.
Khi $t = 0$: $h = 19{,}6$; khi $t = 2$: $h = 0$; $h$ giảm khi $t$ tăng. Tập giá trị: $[0; 19{,}6]$.`,
      r`a) $h = 0 \iff 19.6 - 4.9t^2 = 0 \iff t^2 = 4 \iff t = 2$ (since $t \ge 0$). So the marble reaches the ground after $2$ seconds.
b) We need $t \ge 0$ and $h \ge 0 \iff t^2 \le 4 \iff 0 \le t \le 2$. Domain: $D = [0; 2]$.
At $t = 0$: $h = 19.6$; at $t = 2$: $h = 0$; $h$ decreases as $t$ increases. Range: $[0; 19.6]$.`
    ),
    plots: [{
      title: T('Độ cao $h$ theo thời gian $t$', 'Height $h$ versus time $t$'),
      xRange: [-0.5, 2.5], yRange: [-2, 22],
      curves: [{ expr: '19.6-4.9*x^2', from: 0, to: 2 }],
    }],
  },
  {
    id: 'hd2', page: 12, pageEnd: 13, sectionId: 'muc-2', kind: 'hd', level: 'standard',
    name: T('HĐ2', 'Activity 2'),
    problem: T(
      r`Xét hàm số $y = S(x) = -2x^2 + 20x$ ($0 < x < 10$).
a) Trên mặt phẳng toạ độ $Oxy$, biểu diễn toạ độ các điểm trong bảng giá trị của hàm số lập được ở Ví dụ 1. Nối các điểm đã vẽ lại ta được dạng đồ thị hàm số $y = -2x^2 + 20x$ trên khoảng $(0; 10)$ như trong Hình 6.10. Dạng đồ thị của hàm số $y = -2x^2 + 20x$ có giống với đồ thị của hàm số $y = -2x^2$ hay không?
b) Quan sát dạng đồ thị của hàm số $y = -2x^2 + 20x$ trong Hình 6.10, tìm toạ độ điểm cao nhất của đồ thị.
c) Thực hiện phép biến đổi:
$y = -2x^2 + 20x = -2(x^2 - 10x) = -2(x^2 - 2 \cdot 5 \cdot x + 25) + 50 = -2(x - 5)^2 + 50.$
Hãy cho biết giá trị lớn nhất của diện tích mảnh đất được rào chắn. Từ đó suy ra lời giải của bài toán ở phần mở đầu.`,
      r`Consider the function $y = S(x) = -2x^2 + 20x$ ($0 < x < 10$).
a) In the coordinate plane $Oxy$, plot the points of the table of values from Example 1. Connecting them gives the shape of the graph of $y = -2x^2 + 20x$ on $(0; 10)$ as in Figure 6.10. Does the graph of $y = -2x^2 + 20x$ look like the graph of $y = -2x^2$?
b) Looking at the graph of $y = -2x^2 + 20x$ in Figure 6.10, find the coordinates of the highest point of the graph.
c) Perform the transformation:
$y = -2x^2 + 20x = -2(x^2 - 10x) = -2(x^2 - 2 \cdot 5 \cdot x + 25) + 50 = -2(x - 5)^2 + 50.$
State the largest value of the area of the fenced plot. Hence deduce the solution of the opening problem.`
    ),
    hint: T(
      r`a) So sánh hình dạng: cả hai đều là đường cong quay bề lõm lên hay xuống? Có trục đối xứng không?
b) Nhìn điểm có tung độ lớn nhất trên Hình 6.10 (trong bảng ở Ví dụ 1, giá trị lớn nhất là $50$).
c) $(x - 5)^2 \ge 0$ nên $-2(x - 5)^2 \le 0$. Khi nào dấu bằng xảy ra?`,
      r`a) Compare shapes: do both curves open up or down? Is there an axis of symmetry?
b) Look for the point with the largest y-coordinate in Figure 6.10 (in the table of Example 1 the largest value is $50$).
c) $(x - 5)^2 \ge 0$, so $-2(x - 5)^2 \le 0$. When does equality hold?`
    ),
    solution: T(
      r`a) Có: đồ thị của $y = -2x^2 + 20x$ cũng là một đường cong dạng parabol quay bề lõm xuống dưới, giống dạng đồ thị của $y = -2x^2$ (nhưng được dời đi).
b) Điểm cao nhất của đồ thị là điểm có toạ độ $(5; 50)$.
c) Vì $(x - 5)^2 \ge 0$ nên $y = -2(x - 5)^2 + 50 \le 50$, dấu “=” xảy ra khi $x = 5$.
Vậy giá trị lớn nhất của diện tích mảnh đất rào chắn là $50\text{ m}^2$, đạt được khi $x = 5$ (thoả $0 < x < 10$).
Lời giải bài toán mở đầu: hai cột góc cần cắm cách bờ tường $5\text{ m}$ (khi đó $PQ = 10\text{ m}$).`,
      r`a) Yes: the graph of $y = -2x^2 + 20x$ is also a parabola-shaped curve opening downward, like the graph of $y = -2x^2$ (but shifted).
b) The highest point of the graph is $(5; 50)$.
c) Since $(x - 5)^2 \ge 0$, $y = -2(x - 5)^2 + 50 \le 50$, with equality when $x = 5$.
So the largest area of the fenced plot is $50\text{ m}^2$, reached at $x = 5$ (within $0 < x < 10$).
Solution of the opening problem: the two corner posts should be $5\text{ m}$ from the wall (then $PQ = 10\text{ m}$).`
    ),
    plots: [{
      title: T('Hình 6.10: $y = -2x^2 + 20x$', 'Figure 6.10: $y = -2x^2 + 20x$'),
      xRange: [-1, 11], yRange: [-5, 55],
      curves: [{ expr: '-2*x^2+20*x', from: 0, to: 10, openFrom: true, openTo: true }],
    }],
  },

  // ---------------- TRANG 13 ----------------
  {
    id: 'hd3', page: 13, sectionId: 'muc-2', kind: 'hd', level: 'standard',
    name: T('HĐ3', 'Activity 3'),
    problem: T(
      r`Tương tự HĐ2, ta có dạng đồ thị của một số hàm số bậc hai: $y = x^2 + 2x + 2$ (đỉnh $(-1; 1)$) và $y = -2x^2 - 3x + 1$ (đỉnh có tung độ $\dfrac{17}{8}$, hoành độ $-\dfrac{3}{4}$). Từ các đồ thị đó, hãy nêu nội dung thay vào ô có dấu “?” trong bảng sau cho thích hợp.
| Hàm số | Hệ số $a$ | Bề lõm của đồ thị | Toạ độ điểm cao nhất/thấp nhất | Trục đối xứng |
| $y = x^2 + 2x + 2$ | $1$ | Quay lên | $(-1; 1)$ | $x = -1$ |
| $y = -2x^2 - 3x + 1$ | ? | ? | ? | ? |`,
      r`Similar to Activity 2, here are the graph shapes of some quadratic functions: $y = x^2 + 2x + 2$ (vertex $(-1; 1)$) and $y = -2x^2 - 3x + 1$ (vertex with y-coordinate $\dfrac{17}{8}$ and x-coordinate $-\dfrac{3}{4}$). From these graphs, fill in the cells marked “?” in the table.
| Function | Coefficient $a$ | Opening of the graph | Coordinates of the highest/lowest point | Axis of symmetry |
| $y = x^2 + 2x + 2$ | $1$ | Opens up | $(-1; 1)$ | $x = -1$ |
| $y = -2x^2 - 3x + 1$ | ? | ? | ? | ? |`
    ),
    hint: T(
      r`Đọc hệ số $a$ của $-2x^2 - 3x + 1$: $a = ?$. Dấu của $a$ cho biết bề lõm quay lên hay xuống.
Nếu quay xuống thì đỉnh là điểm cao nhất.
Trục đối xứng là đường thẳng đứng qua đỉnh.`,
      r`Read the coefficient $a$ of $-2x^2 - 3x + 1$: $a = ?$. The sign of $a$ tells whether it opens up or down.
If it opens downward, the vertex is the highest point.
The axis of symmetry is the vertical line through the vertex.`
    ),
    solution: T(
      r`Với $y = -2x^2 - 3x + 1$: $a = -2$; bề lõm quay xuống; điểm cao nhất là $\left(-\dfrac{3}{4}; \dfrac{17}{8}\right)$; trục đối xứng là $x = -\dfrac{3}{4}$.
(Kiểm tra: $-\dfrac{b}{2a} = \dfrac{3}{-4} = -\dfrac{3}{4}$; $y\left(-\dfrac{3}{4}\right) = -\dfrac{9}{8} + \dfrac{9}{4} + 1 = \dfrac{17}{8}$.)
| Hàm số | Hệ số $a$ | Bề lõm | Điểm cao nhất/thấp nhất | Trục đối xứng |
| $y = -2x^2 - 3x + 1$ | $-2$ | Quay xuống | $\left(-\dfrac{3}{4}; \dfrac{17}{8}\right)$ | $x = -\dfrac{3}{4}$ |
Tổng quát: $y = ax^2 + bx + c = a\left(x^2 + 2\dfrac{b}{2a}x + \dfrac{b^2}{4a^2}\right) - \dfrac{b^2}{4a} + c = a\left(x + \dfrac{b}{2a}\right)^2 - \dfrac{\Delta}{4a}$, với $\Delta = b^2 - 4ac$.`,
      r`For $y = -2x^2 - 3x + 1$: $a = -2$; it opens downward; the highest point is $\left(-\dfrac{3}{4}; \dfrac{17}{8}\right)$; the axis of symmetry is $x = -\dfrac{3}{4}$.
(Check: $-\dfrac{b}{2a} = \dfrac{3}{-4} = -\dfrac{3}{4}$; $y\left(-\dfrac{3}{4}\right) = -\dfrac{9}{8} + \dfrac{9}{4} + 1 = \dfrac{17}{8}$.)
| Function | Coefficient $a$ | Opening | Highest/lowest point | Axis of symmetry |
| $y = -2x^2 - 3x + 1$ | $-2$ | Opens down | $\left(-\dfrac{3}{4}; \dfrac{17}{8}\right)$ | $x = -\dfrac{3}{4}$ |
In general: $y = ax^2 + bx + c = a\left(x^2 + 2\dfrac{b}{2a}x + \dfrac{b^2}{4a^2}\right) - \dfrac{b^2}{4a} + c = a\left(x + \dfrac{b}{2a}\right)^2 - \dfrac{\Delta}{4a}$, with $\Delta = b^2 - 4ac$.`
    ),
    plots: [{
      title: T('Hai parabol của HĐ3', 'The two parabolas of Activity 3'),
      xRange: [-4, 3], yRange: [-6, 8],
      curves: [{ expr: 'x^2+2*x+2', from: -4, to: 3 }, { expr: '-2*x^2-3*x+1', from: -4, to: 3 }],
    }],
  },

  // ---------------- TRANG 15 ----------------
  {
    id: 'vd2', page: 15, sectionId: 'muc-3', kind: 'vd', level: 'standard',
    name: T('Ví dụ 2', 'Example 2'),
    problem: T(
      r`a) Vẽ parabol $y = -2x^2 - 2x + 4$.
b) Từ đồ thị, hãy tìm khoảng đồng biến, nghịch biến và giá trị lớn nhất của hàm số $y = -2x^2 - 2x + 4$.`,
      r`a) Draw the parabola $y = -2x^2 - 2x + 4$.
b) From the graph, find the intervals of increase and decrease and the maximum value of $y = -2x^2 - 2x + 4$.`
    ),
    hint: T(
      r`Bước 1: Xác định $a$, $b$, $c$ và bề lõm.
Bước 2: Đỉnh $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$ và trục đối xứng.
Bước 3: Giao điểm với $Oy$ và $Ox$ (giải $-2x^2 - 2x + 4 = 0$); lấy thêm điểm đối xứng.
Bước 4: Đọc khoảng đồng biến, nghịch biến theo đỉnh.`,
      r`Step 1: Identify $a$, $b$, $c$ and the opening direction.
Step 2: Vertex $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$ and axis of symmetry.
Step 3: Intercepts with $Oy$ and $Ox$ (solve $-2x^2 - 2x + 4 = 0$); take an extra symmetric point.
Step 4: Read the intervals of increase and decrease from the vertex.`
    ),
    solution: T(
      r`a) Ta có $a = -2 < 0$ nên parabol quay bề lõm xuống dưới.
Đỉnh $I\left(-\dfrac{1}{2}; \dfrac{9}{2}\right)$. Trục đối xứng $x = -\dfrac{1}{2}$.
Giao điểm với trục $Oy$ là $A(0; 4)$.
Parabol cắt trục hoành tại hai điểm có hoành độ là nghiệm của phương trình $-2x^2 - 2x + 4 = 0$, tức là $x = 1$ và $x = -2$ (H.6.12).
Để vẽ đồ thị chính xác hơn, lấy thêm điểm đối xứng với $A$ qua trục đối xứng $x = -\dfrac{1}{2}$ là $B(-1; 4)$.
b) Từ đồ thị ta thấy:
• Hàm số đồng biến trên $\left(-\infty; -\dfrac{1}{2}\right)$, nghịch biến trên $\left(-\dfrac{1}{2}; +\infty\right)$;
• Giá trị lớn nhất của hàm số là $y = \dfrac{9}{2}$, khi $x = -\dfrac{1}{2}$.`,
      r`a) We have $a = -2 < 0$, so the parabola opens downward.
Vertex $I\left(-\dfrac{1}{2}; \dfrac{9}{2}\right)$. Axis of symmetry $x = -\dfrac{1}{2}$.
It meets the $Oy$ axis at $A(0; 4)$.
It meets the x-axis at two points whose x-coordinates solve $-2x^2 - 2x + 4 = 0$, that is $x = 1$ and $x = -2$ (Fig. 6.12).
For a more accurate graph, take the point symmetric to $A$ about the axis $x = -\dfrac{1}{2}$, which is $B(-1; 4)$.
b) From the graph:
• The function is increasing on $\left(-\infty; -\dfrac{1}{2}\right)$ and decreasing on $\left(-\dfrac{1}{2}; +\infty\right)$;
• The maximum value is $y = \dfrac{9}{2}$, at $x = -\dfrac{1}{2}$.`
    ),
    plots: [{
      title: T('Hình 6.12', 'Figure 6.12'),
      xRange: [-3, 2], yRange: [-3, 6],
      curves: [{ expr: '-2*x^2-2*x+4', from: -3, to: 2 }],
    }],
  },
  {
    id: 'lt2', page: 15, sectionId: 'muc-3', kind: 'lt', level: 'standard',
    name: T('Luyện tập 2', 'Practice 2'),
    problem: T(
      r`Vẽ parabol $y = 3x^2 - 10x + 7$. Từ đó tìm khoảng đồng biến, nghịch biến và giá trị nhỏ nhất của hàm số $y = 3x^2 - 10x + 7$.`,
      r`Draw the parabola $y = 3x^2 - 10x + 7$. Hence find the intervals of increase and decrease and the minimum value of $y = 3x^2 - 10x + 7$.`
    ),
    hint: T(
      r`$a = 3 > 0$: parabol quay bề lõm lên trên.
Hoành độ đỉnh $-\dfrac{b}{2a} = \dfrac{10}{6}$; tính $\Delta = b^2 - 4ac$ rồi tung độ đỉnh $-\dfrac{\Delta}{4a}$.
Giao $Oy$: $(0; 7)$. Giao $Ox$: giải $3x^2 - 10x + 7 = 0$ (thử $x = 1$).`,
      r`$a = 3 > 0$: the parabola opens upward.
The vertex x-coordinate is $-\dfrac{b}{2a} = \dfrac{10}{6}$; compute $\Delta = b^2 - 4ac$ and then the vertex y-coordinate $-\dfrac{\Delta}{4a}$.
$Oy$ intercept: $(0; 7)$. $Ox$ intercepts: solve $3x^2 - 10x + 7 = 0$ (try $x = 1$).`
    ),
    solution: T(
      r`Ta có $a = 3 > 0$ nên parabol quay bề lõm lên trên. $\Delta = (-10)^2 - 4 \cdot 3 \cdot 7 = 16$.
Đỉnh $I\left(\dfrac{5}{3}; -\dfrac{4}{3}\right)$ (vì $-\dfrac{b}{2a} = \dfrac{10}{6} = \dfrac{5}{3}$ và $-\dfrac{\Delta}{4a} = -\dfrac{16}{12} = -\dfrac{4}{3}$). Trục đối xứng $x = \dfrac{5}{3}$.
Giao với $Oy$: $A(0; 7)$. Giao với $Ox$: $3x^2 - 10x + 7 = 0 \iff x = 1$ hoặc $x = \dfrac{7}{3}$.
Điểm đối xứng với $A$ qua trục: $B\left(\dfrac{10}{3}; 7\right)$.
Từ đồ thị: hàm số nghịch biến trên $\left(-\infty; \dfrac{5}{3}\right)$, đồng biến trên $\left(\dfrac{5}{3}; +\infty\right)$, giá trị nhỏ nhất bằng $-\dfrac{4}{3}$ khi $x = \dfrac{5}{3}$.`,
      r`We have $a = 3 > 0$, so the parabola opens upward. $\Delta = (-10)^2 - 4 \cdot 3 \cdot 7 = 16$.
Vertex $I\left(\dfrac{5}{3}; -\dfrac{4}{3}\right)$ (since $-\dfrac{b}{2a} = \dfrac{10}{6} = \dfrac{5}{3}$ and $-\dfrac{\Delta}{4a} = -\dfrac{16}{12} = -\dfrac{4}{3}$). Axis of symmetry $x = \dfrac{5}{3}$.
$Oy$ intercept: $A(0; 7)$. $Ox$ intercepts: $3x^2 - 10x + 7 = 0 \iff x = 1$ or $x = \dfrac{7}{3}$.
The point symmetric to $A$ about the axis: $B\left(\dfrac{10}{3}; 7\right)$.
From the graph: the function is decreasing on $\left(-\infty; \dfrac{5}{3}\right)$, increasing on $\left(\dfrac{5}{3}; +\infty\right)$, and its minimum value is $-\dfrac{4}{3}$ at $x = \dfrac{5}{3}$.`
    ),
    plots: [{
      title: T('Đáp án', 'Answer'),
      xRange: [-1, 4], yRange: [-3, 10],
      curves: [{ expr: '3*x^2-10*x+7', from: -1, to: 4 }],
    }],
  },
  {
    id: 'vdung2', page: 15, sectionId: 'muc-4', kind: 'vdung', level: 'advanced',
    name: T('Vận dụng 2 (trụ tháp cầu vượt Đà Nẵng)', 'Application 2 (Da Nang bridge tower)'),
    problem: T(
      r`Bạn Nam đứng dưới chân cầu vượt ba tầng ở nút giao ngã ba Huế, thuộc thành phố Đà Nẵng để ngắm cầu vượt (H.6.13). Biết rằng trụ tháp cầu có dạng đường parabol, khoảng cách giữa hai chân trụ tháp khoảng $27\text{ m}$, chiều cao của trụ tháp tính từ điểm trên mặt đất cách chân trụ tháp $2{,}26\text{ m}$ là $20\text{ m}$. Hãy giúp bạn Nam ước lượng độ cao của đỉnh trụ tháp cầu (so với mặt đất).
Hướng dẫn: Chọn hệ trục toạ độ $Oxy$ sao cho một chân trụ tháp đặt tại gốc toạ độ, chân còn lại đặt trên tia $Ox$. Khi đó trụ tháp là một phần của đồ thị hàm số dạng $y = ax^2 + bx$.`,
      r`Nam stands under the three-level overpass at the Hue junction in Da Nang to look at the bridge (Fig. 6.13). The bridge tower is parabolic, the distance between the two tower feet is about $27\text{ m}$, and the tower’s height, at the point on the ground $2.26\text{ m}$ from a foot, is $20\text{ m}$. Help Nam estimate the height of the top of the tower (above the ground).
Hint: Choose a coordinate system $Oxy$ with one foot at the origin and the other on the ray $Ox$. Then the tower is part of the graph of a function $y = ax^2 + bx$.`
    ),
    hint: T(
      r`Chân thứ hai có toạ độ $(27; 0)$: thay vào $y = ax^2 + bx$ để có mối liên hệ giữa $a$ và $b$.
Điểm $(2{,}26; 20)$ cũng thuộc parabol: lập phương trình thứ hai.
Giải hệ tìm $a, b$; độ cao đỉnh là tung độ đỉnh, đỉnh nằm ở chính giữa hai chân ($x = 13{,}5$).`,
      r`The second foot has coordinates $(27; 0)$: substitute into $y = ax^2 + bx$ to relate $a$ and $b$.
The point $(2.26; 20)$ is also on the parabola: form a second equation.
Solve for $a, b$; the height of the top is the vertex y-coordinate, and the vertex is midway between the feet ($x = 13.5$).`
    ),
    solution: T(
      r`Chọn hệ trục như hướng dẫn: parabol đi qua $O(0; 0)$ nên có dạng $y = ax^2 + bx$, và đi qua $(27; 0)$:
$729a + 27b = 0 \Rightarrow b = -27a$.
Điểm $(2{,}26; 20)$ thuộc parabol: $2{,}26^2 a + 2{,}26 b = 20 \Rightarrow (5{,}1076 - 61{,}02)a = 20 \Rightarrow a = -\dfrac{20}{55{,}9124} \approx -0{,}3577$, suy ra $b = -27a \approx 9{,}658$.
Đỉnh có hoành độ $-\dfrac{b}{2a} = 13{,}5$ và tung độ $y(13{,}5) = a \cdot 13{,}5^2 + b \cdot 13{,}5 \approx 65{,}2$.
Vậy độ cao của đỉnh trụ tháp cầu khoảng $65{,}2\text{ m}$ so với mặt đất.`,
      r`Choose the axes as in the hint: the parabola passes through $O(0; 0)$ so it has the form $y = ax^2 + bx$, and passes through $(27; 0)$:
$729a + 27b = 0 \Rightarrow b = -27a$.
The point $(2.26; 20)$ lies on it: $2.26^2 a + 2.26 b = 20 \Rightarrow (5.1076 - 61.02)a = 20 \Rightarrow a = -\dfrac{20}{55.9124} \approx -0.3577$, so $b = -27a \approx 9.658$.
The vertex has x-coordinate $-\dfrac{b}{2a} = 13.5$ and y-coordinate $y(13.5) = a \cdot 13.5^2 + b \cdot 13.5 \approx 65.2$.
So the top of the tower is about $65.2\text{ m}$ above the ground.`
    ),
    plots: [{
      title: T('Trụ tháp parabol', 'The parabolic tower'),
      xRange: [-2, 29], yRange: [-5, 70],
      curves: [{ expr: '-0.357702*x^2+9.657965*x', from: 0, to: 27 }],
    }],
    teacherNote: 'Đáp số làm tròn ≈ 65,2 m; đối chiếu đáp án sách giáo viên (có thể làm tròn khác đôi chút).',
  },

  // ---------------- TRANG 16 ----------------
  {
    id: 'bt-6-7', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.7', 'Exercise 6.7'),
    problem: T(
      r`Vẽ các đường parabol sau:
a) $y = x^2 - 3x + 2$;  b) $y = -2x^2 + 2x + 3$;
c) $y = x^2 + 2x + 1$;  d) $y = -x^2 + x - 1$.`,
      r`Draw the following parabolas:
a) $y = x^2 - 3x + 2$;  b) $y = -2x^2 + 2x + 3$;
c) $y = x^2 + 2x + 1$;  d) $y = -x^2 + x - 1$.`
    ),
    hint: T(
      r`Với mỗi parabol làm đủ 4 bước: đỉnh $\to$ trục đối xứng $\to$ giao điểm với $Oy$, $Ox$ và điểm đối xứng $\to$ vẽ.
Tính $\Delta$ để biết có cắt $Ox$ hay không.`,
      r`For each parabola follow the 4 steps: vertex $\to$ axis of symmetry $\to$ intercepts with $Oy$, $Ox$ and a symmetric point $\to$ draw.
Compute $\Delta$ to see whether it meets $Ox$.`
    ),
    solution: T(
      r`a) $a = 1 > 0$ (quay lên); $\Delta = 1$; đỉnh $I\left(\dfrac{3}{2}; -\dfrac{1}{4}\right)$; trục $x = \dfrac{3}{2}$; cắt $Oy$ tại $(0; 2)$, cắt $Ox$ tại $(1; 0)$ và $(2; 0)$.
b) $a = -2 < 0$ (quay xuống); $\Delta = 28$; đỉnh $I\left(\dfrac{1}{2}; \dfrac{7}{2}\right)$; trục $x = \dfrac{1}{2}$; cắt $Oy$ tại $(0; 3)$; cắt $Ox$ tại $x = \dfrac{1 \pm \sqrt{7}}{2}$.
c) $a = 1 > 0$; $\Delta = 0$; đỉnh $I(-1; 0)$ nằm trên $Ox$ (parabol tiếp xúc $Ox$); trục $x = -1$; cắt $Oy$ tại $(0; 1)$, điểm đối xứng $(-2; 1)$.
d) $a = -1 < 0$; $\Delta = -3 < 0$; đỉnh $I\left(\dfrac{1}{2}; -\dfrac{3}{4}\right)$; trục $x = \dfrac{1}{2}$; không cắt $Ox$; cắt $Oy$ tại $(0; -1)$, điểm đối xứng $(1; -1)$.`,
      r`a) $a = 1 > 0$ (opens up); $\Delta = 1$; vertex $I\left(\dfrac{3}{2}; -\dfrac{1}{4}\right)$; axis $x = \dfrac{3}{2}$; meets $Oy$ at $(0; 2)$ and $Ox$ at $(1; 0)$ and $(2; 0)$.
b) $a = -2 < 0$ (opens down); $\Delta = 28$; vertex $I\left(\dfrac{1}{2}; \dfrac{7}{2}\right)$; axis $x = \dfrac{1}{2}$; meets $Oy$ at $(0; 3)$; meets $Ox$ at $x = \dfrac{1 \pm \sqrt{7}}{2}$.
c) $a = 1 > 0$; $\Delta = 0$; vertex $I(-1; 0)$ lies on $Ox$ (the parabola touches $Ox$); axis $x = -1$; meets $Oy$ at $(0; 1)$, symmetric point $(-2; 1)$.
d) $a = -1 < 0$; $\Delta = -3 < 0$; vertex $I\left(\dfrac{1}{2}; -\dfrac{3}{4}\right)$; axis $x = \dfrac{1}{2}$; does not meet $Ox$; meets $Oy$ at $(0; -1)$, symmetric point $(1; -1)$.`
    ),
    plots: [
      { title: T('a) $y = x^2 - 3x + 2$', 'a) $y = x^2 - 3x + 2$'), xRange: [-1, 4], yRange: [-1, 7], curves: [{ expr: 'x^2-3*x+2', from: -1, to: 4 }] },
      { title: T('b) $y = -2x^2 + 2x + 3$', 'b) $y = -2x^2 + 2x + 3$'), xRange: [-2, 3], yRange: [-7, 5], curves: [{ expr: '-2*x^2+2*x+3', from: -2, to: 3 }] },
      { title: T('c) $y = x^2 + 2x + 1$', 'c) $y = x^2 + 2x + 1$'), xRange: [-4, 2], yRange: [-1, 9], curves: [{ expr: 'x^2+2*x+1', from: -4, to: 2 }] },
      { title: T('d) $y = -x^2 + x - 1$', 'd) $y = -x^2 + x - 1$'), xRange: [-2, 3], yRange: [-7, 1], curves: [{ expr: '-x^2+x-1', from: -2, to: 3 }] },
    ],
  },
  {
    id: 'bt-6-8', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.8', 'Exercise 6.8'),
    problem: T(
      r`Từ các parabol đã vẽ ở Bài tập 6.7, hãy cho biết khoảng đồng biến và khoảng nghịch biến của mỗi hàm số bậc hai tương ứng.`,
      r`From the parabolas drawn in Exercise 6.7, state the interval of increase and the interval of decrease of each corresponding quadratic function.`
    ),
    hint: T(
      r`Chỉ cần hoành độ đỉnh và dấu của $a$.
$a > 0$: nghịch biến bên trái đỉnh, đồng biến bên phải. $a < 0$: ngược lại.`,
      r`You only need the vertex x-coordinate and the sign of $a$.
$a > 0$: decreasing left of the vertex, increasing right of it. $a < 0$: the opposite.`
    ),
    solution: T(
      r`a) $a > 0$, hoành độ đỉnh $\dfrac{3}{2}$: nghịch biến trên $\left(-\infty; \dfrac{3}{2}\right)$, đồng biến trên $\left(\dfrac{3}{2}; +\infty\right)$.
b) $a < 0$, hoành độ đỉnh $\dfrac{1}{2}$: đồng biến trên $\left(-\infty; \dfrac{1}{2}\right)$, nghịch biến trên $\left(\dfrac{1}{2}; +\infty\right)$.
c) $a > 0$, hoành độ đỉnh $-1$: nghịch biến trên $(-\infty; -1)$, đồng biến trên $(-1; +\infty)$.
d) $a < 0$, hoành độ đỉnh $\dfrac{1}{2}$: đồng biến trên $\left(-\infty; \dfrac{1}{2}\right)$, nghịch biến trên $\left(\dfrac{1}{2}; +\infty\right)$.`,
      r`a) $a > 0$, vertex x-coordinate $\dfrac{3}{2}$: decreasing on $\left(-\infty; \dfrac{3}{2}\right)$, increasing on $\left(\dfrac{3}{2}; +\infty\right)$.
b) $a < 0$, vertex x-coordinate $\dfrac{1}{2}$: increasing on $\left(-\infty; \dfrac{1}{2}\right)$, decreasing on $\left(\dfrac{1}{2}; +\infty\right)$.
c) $a > 0$, vertex x-coordinate $-1$: decreasing on $(-\infty; -1)$, increasing on $(-1; +\infty)$.
d) $a < 0$, vertex x-coordinate $\dfrac{1}{2}$: increasing on $\left(-\infty; \dfrac{1}{2}\right)$, decreasing on $\left(\dfrac{1}{2}; +\infty\right)$.`
    ),
  },
  {
    id: 'bt-6-9', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.9', 'Exercise 6.9'),
    problem: T(
      r`Xác định parabol $y = ax^2 + bx + 1$, trong mỗi trường hợp sau:
a) Đi qua hai điểm $A(1; 0)$ và $B(2; 4)$;
b) Đi qua điểm $A(1; 0)$ và có trục đối xứng $x = 1$;
c) Có đỉnh $I(1; 2)$;
d) Đi qua điểm $C(-1; 1)$ và có tung độ đỉnh bằng $-0{,}25$.`,
      r`Determine the parabola $y = ax^2 + bx + 1$ in each case:
a) It passes through $A(1; 0)$ and $B(2; 4)$;
b) It passes through $A(1; 0)$ and has axis of symmetry $x = 1$;
c) It has vertex $I(1; 2)$;
d) It passes through $C(-1; 1)$ and its vertex has y-coordinate $-0.25$.`
    ),
    hint: T(
      r`Mỗi điều kiện cho một phương trình theo $a, b$:
• đi qua điểm $(x_0; y_0)$: thay vào công thức;
• trục đối xứng $x = h$: $-\dfrac{b}{2a} = h$;
• tung độ đỉnh $k$: $c - \dfrac{b^2}{4a} = k$ (ở đây $c = 1$).
Giải hệ hai phương trình hai ẩn $a, b$.`,
      r`Each condition gives an equation in $a, b$:
• passing through $(x_0; y_0)$: substitute into the formula;
• axis of symmetry $x = h$: $-\dfrac{b}{2a} = h$;
• vertex y-coordinate $k$: $c - \dfrac{b^2}{4a} = k$ (here $c = 1$).
Solve the system of two equations in $a, b$.`
    ),
    solution: T(
      r`a) $A$: $a + b + 1 = 0$; $B$: $4a + 2b + 1 = 4$. Từ $b = -1 - a$ thế vào: $4a - 2 - 2a = 3 \Rightarrow a = \dfrac{5}{2}$, $b = -\dfrac{7}{2}$. Vậy $y = \dfrac{5}{2}x^2 - \dfrac{7}{2}x + 1$.
b) $a + b + 1 = 0$ và $-\dfrac{b}{2a} = 1 \Rightarrow b = -2a$. Suy ra $a - 2a + 1 = 0 \Rightarrow a = 1$, $b = -2$. Vậy $y = x^2 - 2x + 1$.
c) $-\dfrac{b}{2a} = 1 \Rightarrow b = -2a$; $y(1) = a + b + 1 = 2 \Rightarrow a - 2a + 1 = 2 \Rightarrow a = -1$, $b = 2$. Vậy $y = -x^2 + 2x + 1$.
d) $C$: $a - b + 1 = 1 \Rightarrow a = b$. Tung độ đỉnh: $1 - \dfrac{b^2}{4a} = 1 - \dfrac{a}{4} = -\dfrac{1}{4} \Rightarrow a = 5$, $b = 5$. Vậy $y = 5x^2 + 5x + 1$.`,
      r`a) $A$: $a + b + 1 = 0$; $B$: $4a + 2b + 1 = 4$. From $b = -1 - a$: $4a - 2 - 2a = 3 \Rightarrow a = \dfrac{5}{2}$, $b = -\dfrac{7}{2}$. So $y = \dfrac{5}{2}x^2 - \dfrac{7}{2}x + 1$.
b) $a + b + 1 = 0$ and $-\dfrac{b}{2a} = 1 \Rightarrow b = -2a$. Hence $a - 2a + 1 = 0 \Rightarrow a = 1$, $b = -2$. So $y = x^2 - 2x + 1$.
c) $-\dfrac{b}{2a} = 1 \Rightarrow b = -2a$; $y(1) = a + b + 1 = 2 \Rightarrow a - 2a + 1 = 2 \Rightarrow a = -1$, $b = 2$. So $y = -x^2 + 2x + 1$.
d) $C$: $a - b + 1 = 1 \Rightarrow a = b$. Vertex y-coordinate: $1 - \dfrac{b^2}{4a} = 1 - \dfrac{a}{4} = -\dfrac{1}{4} \Rightarrow a = 5$, $b = 5$. So $y = 5x^2 + 5x + 1$.`
    ),
  },
  {
    id: 'bt-6-10', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.10', 'Exercise 6.10'),
    problem: T(
      r`Xác định parabol $y = ax^2 + bx + c$, biết rằng parabol đó đi qua điểm $A(8; 0)$ và có đỉnh là $I(6; -12)$.
Gợi ý. Phương trình parabol có thể viết dưới dạng $y = a(x - h)^2 + k$, trong đó $I(h; k)$ là toạ độ đỉnh của parabol.`,
      r`Determine the parabola $y = ax^2 + bx + c$, knowing that it passes through $A(8; 0)$ and has vertex $I(6; -12)$.
Hint. The equation of a parabola can be written as $y = a(x - h)^2 + k$, where $I(h; k)$ is the vertex.`
    ),
    hint: T(
      r`Viết $y = a(x - 6)^2 - 12$.
Thay toạ độ $A(8; 0)$ để tìm $a$.
Khai triển để đưa về dạng $ax^2 + bx + c$.`,
      r`Write $y = a(x - 6)^2 - 12$.
Substitute $A(8; 0)$ to find $a$.
Expand to reach the form $ax^2 + bx + c$.`
    ),
    solution: T(
      r`Đỉnh $I(6; -12)$ nên $y = a(x - 6)^2 - 12$.
Parabol đi qua $A(8; 0)$: $0 = a(8 - 6)^2 - 12 = 4a - 12 \Rightarrow a = 3$.
Vậy $y = 3(x - 6)^2 - 12 = 3x^2 - 36x + 108 - 12 = 3x^2 - 36x + 96$.
Tức là $a = 3$, $b = -36$, $c = 96$.`,
      r`The vertex is $I(6; -12)$, so $y = a(x - 6)^2 - 12$.
It passes through $A(8; 0)$: $0 = a(8 - 6)^2 - 12 = 4a - 12 \Rightarrow a = 3$.
So $y = 3(x - 6)^2 - 12 = 3x^2 - 36x + 108 - 12 = 3x^2 - 36x + 96$.
That is $a = 3$, $b = -36$, $c = 96$.`
    ),
  },
  {
    id: 'bt-6-11', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.11', 'Exercise 6.11'),
    problem: T(
      r`Gọi $(P)$ là đồ thị hàm số bậc hai $y = ax^2 + bx + c$. Hãy xác định dấu của hệ số $a$ và biệt thức $\Delta$, trong mỗi trường hợp sau:
a) $(P)$ nằm hoàn toàn phía trên trục hoành;
b) $(P)$ nằm hoàn toàn phía dưới trục hoành;
c) $(P)$ cắt trục hoành tại hai điểm phân biệt và có đỉnh nằm phía dưới trục hoành;
d) $(P)$ tiếp xúc với trục hoành và nằm phía trên trục hoành.`,
      r`Let $(P)$ be the graph of the quadratic function $y = ax^2 + bx + c$. Determine the signs of the coefficient $a$ and the discriminant $\Delta$ in each case:
a) $(P)$ lies entirely above the x-axis;
b) $(P)$ lies entirely below the x-axis;
c) $(P)$ meets the x-axis at two distinct points and its vertex is below the x-axis;
d) $(P)$ touches the x-axis and lies above it.`
    ),
    hint: T(
      r`Dấu của $a$ cho biết bề lõm quay lên ($a > 0$) hay xuống ($a < 0$).
Tung độ đỉnh là $-\dfrac{\Delta}{4a}$: xét dấu của nó theo vị trí đỉnh so với trục hoành.
Số giao điểm với $Ox$ phụ thuộc vào dấu của $\Delta$.`,
      r`The sign of $a$ tells whether it opens up ($a > 0$) or down ($a < 0$).
The vertex y-coordinate is $-\dfrac{\Delta}{4a}$: study its sign from the vertex position relative to the x-axis.
The number of intersections with $Ox$ depends on the sign of $\Delta$.`
    ),
    solution: T(
      r`a) Nằm hoàn toàn phía trên $Ox$: bề lõm quay lên và đỉnh ở trên $Ox$: $a > 0$ và $\Delta < 0$.
b) Nằm hoàn toàn phía dưới $Ox$: bề lõm quay xuống và đỉnh ở dưới $Ox$: $a < 0$ và $\Delta < 0$.
c) Cắt $Ox$ tại hai điểm phân biệt: $\Delta > 0$; đỉnh dưới $Ox$ nên parabol phải quay lên: $a > 0$.
d) Tiếp xúc $Ox$: $\Delta = 0$ (đỉnh nằm trên $Ox$); nằm phía trên $Ox$ nên quay lên: $a > 0$.`,
      r`a) Entirely above $Ox$: it opens up and the vertex is above $Ox$: $a > 0$ and $\Delta < 0$.
b) Entirely below $Ox$: it opens down and the vertex is below $Ox$: $a < 0$ and $\Delta < 0$.
c) Two distinct intersections with $Ox$: $\Delta > 0$; the vertex is below $Ox$ so it must open up: $a > 0$.
d) Touching $Ox$: $\Delta = 0$ (the vertex is on $Ox$); lying above $Ox$ means it opens up: $a > 0$.`
    ),
  },
  {
    id: 'bt-6-12', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.12 (cổng Bách khoa)', 'Exercise 6.12 (Hanoi University of Science and Technology gate)'),
    problem: T(
      r`Hai bạn An và Bình trao đổi với nhau.
An nói: “Tớ đọc ở một tài liệu thấy nói rằng cổng Đại học Bách khoa Hà Nội (H.6.14) có dạng một parabol, khoảng cách giữa hai chân cổng là $8\text{ m}$ và chiều cao của cổng tính từ một điểm trên mặt đất cách chân cổng $0{,}5\text{ m}$ là $2{,}93\text{ m}$. Từ đó tớ tính ra được chiều cao của cổng parabol đó là $12\text{ m}$.”
Sau một hồi suy nghĩ, Bình nói: “Nếu dữ kiện như bạn nói, thì chiều cao của cổng parabol mà bạn tính ra ở trên là không chính xác.”
Dựa vào thông tin mà An đọc được, em hãy tính chiều cao của cổng Đại học Bách khoa Hà Nội để xem kết quả bạn An tính được có chính xác không nhé!`,
      r`Two friends An and Binh talk.
An says: “I read in a document that the gate of Hanoi University of Science and Technology (Fig. 6.14) is a parabola, the distance between its two feet is $8\text{ m}$, and the height of the gate at a ground point $0.5\text{ m}$ from a foot is $2.93\text{ m}$. From that I computed that the height of the parabolic gate is $12\text{ m}$.”
After thinking, Binh says: “If the data are as you say, then the height of the gate you computed is not accurate.”
Using An’s information, compute the height of the gate and see whether An’s result is accurate!`
    ),
    hint: T(
      r`Chọn hệ toạ độ: một chân cổng tại $O$, chân kia tại $(8; 0)$; parabol có dạng $y = ax^2 + bx$.
Dùng điều kiện đi qua $(8; 0)$ để liên hệ $b$ với $a$, rồi dùng điểm $(0{,}5; 2{,}93)$.
Chiều cao cổng là tung độ đỉnh (đỉnh ở $x = 4$).`,
      r`Choose coordinates: one foot at $O$, the other at $(8; 0)$; the parabola has the form $y = ax^2 + bx$.
Use passing through $(8; 0)$ to relate $b$ to $a$, then use the point $(0.5; 2.93)$.
The height of the gate is the vertex y-coordinate (vertex at $x = 4$).`
    ),
    solution: T(
      r`Chọn hệ trục: chân cổng ở $O(0; 0)$ và $(8; 0)$ trên tia $Ox$. Parabol: $y = ax^2 + bx$.
Đi qua $(8; 0)$: $64a + 8b = 0 \Rightarrow b = -8a$.
Đi qua $(0{,}5; 2{,}93)$: $0{,}25a + 0{,}5b = 2{,}93 \Rightarrow 0{,}25a - 4a = 2{,}93 \Rightarrow a = -\dfrac{2{,}93}{3{,}75} \approx -0{,}7813$, suy ra $b \approx 6{,}2507$.
Đỉnh có hoành độ $x = 4$ và tung độ $y(4) = 16a + 4b = -16a \approx 12{,}5$.
Vậy chiều cao của cổng khoảng $12{,}5\text{ m}$, không phải $12\text{ m}$. Kết quả của An chưa chính xác (Bình nói đúng).`,
      r`Choose axes: the feet at $O(0; 0)$ and $(8; 0)$ on the ray $Ox$. The parabola is $y = ax^2 + bx$.
Through $(8; 0)$: $64a + 8b = 0 \Rightarrow b = -8a$.
Through $(0.5; 2.93)$: $0.25a + 0.5b = 2.93 \Rightarrow 0.25a - 4a = 2.93 \Rightarrow a = -\dfrac{2.93}{3.75} \approx -0.7813$, so $b \approx 6.2507$.
The vertex has $x = 4$ and $y(4) = 16a + 4b = -16a \approx 12.5$.
So the height of the gate is about $12.5\text{ m}$, not $12\text{ m}$. An’s result is not accurate (Binh is right).`
    ),
    plots: [{
      title: T('Cổng parabol', 'The parabolic gate'),
      xRange: [-1, 9], yRange: [-1, 14],
      curves: [{ expr: '-0.781333*x^2+6.250667*x', from: 0, to: 8 }],
    }],
    teacherNote: 'Đáp số ≈ 12,5 m (làm tròn); đối chiếu đáp án sách giáo viên.',
  },
  {
    id: 'bt-6-13', page: 16, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.13', 'Exercise 6.13'),
    problem: T(
      r`Bác Hùng dùng $40\text{ m}$ lưới thép gai rào thành một mảnh vườn hình chữ nhật để trồng rau.
a) Tính diện tích mảnh vườn hình chữ nhật rào được theo chiều rộng $x$ (mét) của nó.
b) Tìm kích thước của mảnh vườn hình chữ nhật có diện tích lớn nhất mà bác Hùng có thể rào được.`,
      r`Mr. Hung uses $40\text{ m}$ of barbed-wire mesh to fence a rectangular vegetable garden.
a) Express the area of the rectangular garden in terms of its width $x$ (meters).
b) Find the dimensions of the rectangular garden with the largest area that Mr. Hung can fence.`
    ),
    hint: T(
      r`Chu vi $40\text{ m}$ nên nửa chu vi là $20\text{ m}$: chiều dài $= 20 - x$.
$S(x) = x(20 - x)$ với $0 < x < 20$.
Tìm đỉnh của parabol $S(x) = -x^2 + 20x$ (hoặc viết $S = 100 - (x - 10)^2$).`,
      r`The perimeter is $40\text{ m}$, so half of it is $20\text{ m}$: length $= 20 - x$.
$S(x) = x(20 - x)$ with $0 < x < 20$.
Find the vertex of the parabola $S(x) = -x^2 + 20x$ (or write $S = 100 - (x - 10)^2$).`
    ),
    solution: T(
      r`a) Chiều rộng $x$ thì chiều dài là $20 - x$ ($0 < x < 20$). Diện tích $S(x) = x(20 - x) = -x^2 + 20x$ ($\text{m}^2$).
b) $a = -1 < 0$ nên $S$ đạt giá trị lớn nhất tại đỉnh: $x = -\dfrac{b}{2a} = 10$, $S(10) = -100 + 200 = 100$.
(Cách khác: $S(x) = 100 - (x - 10)^2 \le 100$.)
Vậy mảnh vườn có diện tích lớn nhất là $100\text{ m}^2$ với kích thước $10\text{ m} \times 10\text{ m}$ (hình vuông).`,
      r`a) With width $x$, the length is $20 - x$ ($0 < x < 20$). Area $S(x) = x(20 - x) = -x^2 + 20x$ ($\text{m}^2$).
b) $a = -1 < 0$, so $S$ is largest at the vertex: $x = -\dfrac{b}{2a} = 10$, $S(10) = -100 + 200 = 100$.
(Another way: $S(x) = 100 - (x - 10)^2 \le 100$.)
So the largest garden has area $100\text{ m}^2$ with dimensions $10\text{ m} \times 10\text{ m}$ (a square).`
    ),
    plots: [{
      title: T(r`$S(x) = -x^2 + 20x$`, r`$S(x) = -x^2 + 20x$`),
      xRange: [-1, 21], yRange: [-10, 110],
      curves: [{ expr: '-x^2+20*x', from: 0, to: 20, openFrom: true, openTo: true }],
    }],
  },
  {
    id: 'bt-6-14', page: 16, pageEnd: 17, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.14 (quỹ đạo vật ném)', 'Exercise 6.14 (trajectory of a thrown object)'),
    problem: T(
      r`Quỹ đạo của một vật được ném lên từ gốc $O$ (được chọn là điểm ném) trong mặt phẳng toạ độ $Oxy$ là một parabol có phương trình $y = \dfrac{-3}{1\,000}x^2 + x$, trong đó $x$ (mét) là khoảng cách theo phương ngang trên mặt đất từ vị trí của vật đến gốc $O$, $y$ (mét) là độ cao của vật so với mặt đất (H.6.15).
a) Tìm độ cao lớn nhất của vật trong quá trình bay.
b) Tính khoảng cách từ điểm chạm đất sau khi bay của vật đến gốc $O$. Khoảng cách này gọi là tầm xa của quỹ đạo.`,
      r`The trajectory of an object thrown up from the origin $O$ (chosen as the throw point) in the coordinate plane $Oxy$ is a parabola with equation $y = \dfrac{-3}{1000}x^2 + x$, where $x$ (meters) is the horizontal distance on the ground from the object to the origin $O$, and $y$ (meters) is the height of the object above the ground (Fig. 6.15).
a) Find the maximum height of the object during its flight.
b) Find the distance from the landing point to the origin $O$. This distance is called the horizontal range of the trajectory.`
    ),
    hint: T(
      r`$a = -\dfrac{3}{1000} < 0$: độ cao lớn nhất là tung độ đỉnh $-\dfrac{\Delta}{4a}$.
Chạm đất khi $y = 0$: giải $-\dfrac{3}{1000}x^2 + x = 0$ (đặt $x$ làm nhân tử chung).
Cũng có thể dùng tính đối xứng: tầm xa bằng hai lần hoành độ đỉnh.`,
      r`$a = -\dfrac{3}{1000} < 0$: the maximum height is the vertex y-coordinate $-\dfrac{\Delta}{4a}$.
It lands when $y = 0$: solve $-\dfrac{3}{1000}x^2 + x = 0$ (factor out $x$).
You can also use symmetry: the range is twice the vertex x-coordinate.`
    ),
    solution: T(
      r`a) $a = -\dfrac{3}{1000}$, $b = 1$, $c = 0$; $\Delta = b^2 - 4ac = 1$.
Hoành độ đỉnh $-\dfrac{b}{2a} = \dfrac{1000}{6} = \dfrac{500}{3}$; độ cao lớn nhất $-\dfrac{\Delta}{4a} = \dfrac{1000}{12} = \dfrac{250}{3} \approx 83{,}3\text{ m}$.
b) $y = 0 \iff x\left(1 - \dfrac{3x}{1000}\right) = 0 \iff x = 0$ hoặc $x = \dfrac{1000}{3}$.
Vậy tầm xa của quỹ đạo là $\dfrac{1000}{3} \approx 333{,}3\text{ m}$ (đúng bằng hai lần hoành độ đỉnh $\dfrac{500}{3}$).`,
      r`a) $a = -\dfrac{3}{1000}$, $b = 1$, $c = 0$; $\Delta = b^2 - 4ac = 1$.
Vertex x-coordinate $-\dfrac{b}{2a} = \dfrac{1000}{6} = \dfrac{500}{3}$; maximum height $-\dfrac{\Delta}{4a} = \dfrac{1000}{12} = \dfrac{250}{3} \approx 83.3\text{ m}$.
b) $y = 0 \iff x\left(1 - \dfrac{3x}{1000}\right) = 0 \iff x = 0$ or $x = \dfrac{1000}{3}$.
So the horizontal range is $\dfrac{1000}{3} \approx 333.3\text{ m}$ (exactly twice the vertex x-coordinate $\dfrac{500}{3}$).`
    ),
    plots: [{
      title: T('Hình 6.15', 'Figure 6.15'),
      xRange: [-20, 360], yRange: [-10, 95],
      curves: [{ expr: '-0.003*x^2+x', from: 0, to: 333.333 }],
    }],
  },
];

// ---------------------------------------------------------------------
// 6. LUYỆN TẬP (Tab 4) – 3 dạng theo cấu trúc mới
//    lv: 'nb' = Nhận biết · 'th' = Thông hiểu · 'vd' = Vận dụng
// ---------------------------------------------------------------------
export type Lv = 'nb' | 'th' | 'vd';

export const QUIZ = {
  // PHẦN I – Trắc nghiệm nhiều lựa chọn (6 câu: 3 nhận biết + 3 thông hiểu). correctIndex: 0=A, 1=B, 2=C, 3=D
  multipleChoice: [
    {
      id: 'mcq-1', lv: 'nb' as Lv,
      question: T(r`Hàm số nào sau đây là hàm số bậc hai?`, r`Which of the following is a quadratic function?`),
      options: [
        T(r`$y = x^3 + 2x$`, r`$y = x^3 + 2x$`),
        T(r`$y = 2x + 1$`, r`$y = 2x + 1$`),
        T(r`$y = -3x^2 + 1$`, r`$y = -3x^2 + 1$`),
        T(r`$y = \dfrac{1}{x^2}$`, r`$y = \dfrac{1}{x^2}$`),
      ],
      correctIndex: 2,
      explanation: T(
        r`Hàm số bậc hai có dạng $y = ax^2 + bx + c$ với $a \ne 0$. $y = -3x^2 + 1$ có $a = -3$, $b = 0$, $c = 1$.`,
        r`A quadratic function has the form $y = ax^2 + bx + c$ with $a \ne 0$. $y = -3x^2 + 1$ has $a = -3$, $b = 0$, $c = 1$.`
      ),
    },
    {
      id: 'mcq-2', lv: 'nb' as Lv,
      question: T(
        r`Đỉnh của parabol $y = ax^2 + bx + c$ ($a \ne 0$) có hoành độ bằng:`,
        r`The vertex of the parabola $y = ax^2 + bx + c$ ($a \ne 0$) has x-coordinate:`
      ),
      options: [
        T(r`$\dfrac{b}{2a}$`, r`$\dfrac{b}{2a}$`),
        T(r`$-\dfrac{b}{2a}$`, r`$-\dfrac{b}{2a}$`),
        T(r`$-\dfrac{b}{a}$`, r`$-\dfrac{b}{a}$`),
        T(r`$-\dfrac{\Delta}{4a}$`, r`$-\dfrac{\Delta}{4a}$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`Đỉnh là $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$; $-\dfrac{b}{2a}$ là hoành độ, còn $-\dfrac{\Delta}{4a}$ là tung độ.`,
        r`The vertex is $I\left(-\dfrac{b}{2a}; -\dfrac{\Delta}{4a}\right)$; $-\dfrac{b}{2a}$ is the x-coordinate and $-\dfrac{\Delta}{4a}$ is the y-coordinate.`
      ),
    },
    {
      id: 'mcq-3', lv: 'nb' as Lv,
      question: T(
        r`Đồ thị của hàm số $y = ax^2 + bx + c$ với $a > 0$ là một parabol:`,
        r`The graph of $y = ax^2 + bx + c$ with $a > 0$ is a parabola that:`
      ),
      options: [
        T(r`quay bề lõm lên trên`, r`opens upward`),
        T(r`quay bề lõm xuống dưới`, r`opens downward`),
        T(r`là một đường thẳng`, r`is a straight line`),
        T(r`có đỉnh là điểm cao nhất`, r`has its vertex as the highest point`),
      ],
      correctIndex: 0,
      explanation: T(
        r`Khi $a > 0$ parabol quay bề lõm lên trên và đỉnh là điểm thấp nhất; khi $a < 0$ thì ngược lại.`,
        r`When $a > 0$ the parabola opens upward and the vertex is the lowest point; when $a < 0$ it is the opposite.`
      ),
    },
    {
      id: 'mcq-4', lv: 'th' as Lv,
      question: T(
        r`Toạ độ đỉnh của parabol $y = x^2 - 4x + 3$ là:`,
        r`The vertex of the parabola $y = x^2 - 4x + 3$ is:`
      ),
      options: [
        T(r`$(2; -1)$`, r`$(2; -1)$`),
        T(r`$(-2; 15)$`, r`$(-2; 15)$`),
        T(r`$(2; 1)$`, r`$(2; 1)$`),
        T(r`$(4; 3)$`, r`$(4; 3)$`),
      ],
      correctIndex: 0,
      explanation: T(
        r`$-\dfrac{b}{2a} = \dfrac{4}{2} = 2$; $y(2) = 4 - 8 + 3 = -1$. Đỉnh $I(2; -1)$.`,
        r`$-\dfrac{b}{2a} = \dfrac{4}{2} = 2$; $y(2) = 4 - 8 + 3 = -1$. Vertex $I(2; -1)$.`
      ),
    },
    {
      id: 'mcq-5', lv: 'th' as Lv,
      question: T(
        r`Hàm số $y = -x^2 + 2x + 3$ đồng biến trên khoảng nào sau đây?`,
        r`On which interval is $y = -x^2 + 2x + 3$ increasing?`
      ),
      options: [
        T(r`$(-\infty; 1)$`, r`$(-\infty; 1)$`),
        T(r`$(1; +\infty)$`, r`$(1; +\infty)$`),
        T(r`$(-\infty; -1)$`, r`$(-\infty; -1)$`),
        T(r`$(-1; +\infty)$`, r`$(-1; +\infty)$`),
      ],
      correctIndex: 0,
      explanation: T(
        r`$a = -1 < 0$ và hoành độ đỉnh $-\dfrac{b}{2a} = \dfrac{-2}{-2} = 1$. Với $a < 0$, hàm số đồng biến trên $(-\infty; 1)$ và nghịch biến trên $(1; +\infty)$.`,
        r`$a = -1 < 0$ and the vertex x-coordinate is $-\dfrac{b}{2a} = \dfrac{-2}{-2} = 1$. For $a < 0$ the function is increasing on $(-\infty; 1)$ and decreasing on $(1; +\infty)$.`
      ),
    },
    {
      id: 'mcq-6', lv: 'th' as Lv,
      question: T(
        r`Giá trị nhỏ nhất của hàm số $y = 2x^2 - 4x + 5$ bằng:`,
        r`The minimum value of the function $y = 2x^2 - 4x + 5$ is:`
      ),
      options: [
        T(r`$5$`, r`$5$`),
        T(r`$3$`, r`$3$`),
        T(r`$-3$`, r`$-3$`),
        T(r`$1$`, r`$1$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`$a = 2 > 0$; hoành độ đỉnh $x = 1$; $y(1) = 2 - 4 + 5 = 3$. Giá trị nhỏ nhất bằng $3$. (Hoặc $y = 2(x - 1)^2 + 3 \ge 3$.)`,
        r`$a = 2 > 0$; the vertex has $x = 1$; $y(1) = 2 - 4 + 5 = 3$. The minimum value is $3$. (Or $y = 2(x - 1)^2 + 3 \ge 3$.)`
      ),
    },
  ],

  // PHẦN II – Đúng/Sai (2 câu, mỗi câu 4 ý). Điểm mỗi câu: 1 ý đúng 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0
  trueFalse: [
    {
      id: 'tf-1', lv: 'th' as Lv,
      stem: T(
        r`Cho hàm số $y = f(x) = -x^2 + 4x - 3$. Xét tính đúng sai của các khẳng định sau:`,
        r`Given the function $y = f(x) = -x^2 + 4x - 3$. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Hàm số đã cho là hàm số bậc hai với $a = -1$.`, r`The function is quadratic with $a = -1$.`), isTrue: true,
          explanation: T(r`$f(x) = -x^2 + 4x - 3$ có $a = -1 \ne 0$, $b = 4$, $c = -3$.`, r`$f(x) = -x^2 + 4x - 3$ has $a = -1 \ne 0$, $b = 4$, $c = -3$.`),
        },
        {
          text: T(r`Đồ thị của hàm số có đỉnh $I(2; 1)$.`, r`The graph has vertex $I(2; 1)$.`), isTrue: true,
          explanation: T(r`$-\dfrac{b}{2a} = \dfrac{-4}{-2} = 2$; $f(2) = -4 + 8 - 3 = 1$.`, r`$-\dfrac{b}{2a} = \dfrac{-4}{-2} = 2$; $f(2) = -4 + 8 - 3 = 1$.`),
        },
        {
          text: T(r`Đồ thị của hàm số cắt trục tung tại điểm $(0; 3)$.`, r`The graph meets the y-axis at the point $(0; 3)$.`), isTrue: false,
          explanation: T(r`Giao điểm với trục tung là $(0; c) = (0; -3)$, không phải $(0; 3)$.`, r`The y-intercept is $(0; c) = (0; -3)$, not $(0; 3)$.`),
        },
        {
          text: T(r`Hàm số nghịch biến trên khoảng $(2; +\infty)$.`, r`The function is decreasing on $(2; +\infty)$.`), isTrue: true,
          explanation: T(r`$a < 0$ nên hàm số nghịch biến bên phải đỉnh, tức trên $(2; +\infty)$.`, r`Since $a < 0$ the function is decreasing to the right of the vertex, that is on $(2; +\infty)$.`),
        },
      ],
    },
    {
      id: 'tf-2', lv: 'vd' as Lv,
      stem: T(
        r`Một quả bóng được đá lên từ mặt đất (điểm $O$). Quỹ đạo của quả bóng là parabol $y = -0{,}05x^2 + x$, trong đó $x$ (m) là khoảng cách theo phương ngang tính từ $O$ và $y$ (m) là độ cao so với mặt đất. Xét tính đúng sai của các khẳng định sau:`,
        r`A ball is kicked up from the ground (point $O$). Its trajectory is the parabola $y = -0.05x^2 + x$, where $x$ (m) is the horizontal distance from $O$ and $y$ (m) is the height above the ground. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Quả bóng đạt độ cao lớn nhất khi $x = 10\text{ m}$.`, r`The ball reaches its maximum height when $x = 10\text{ m}$.`), isTrue: true,
          explanation: T(r`$-\dfrac{b}{2a} = \dfrac{-1}{-0{,}1} = 10$.`, r`$-\dfrac{b}{2a} = \dfrac{-1}{-0.1} = 10$.`),
        },
        {
          text: T(r`Độ cao lớn nhất của quả bóng là $5\text{ m}$.`, r`The maximum height of the ball is $5\text{ m}$.`), isTrue: true,
          explanation: T(r`$y(10) = -0{,}05 \cdot 100 + 10 = 5$.`, r`$y(10) = -0.05 \cdot 100 + 10 = 5$.`),
        },
        {
          text: T(r`Tầm xa của quả bóng là $30\text{ m}$.`, r`The horizontal range of the ball is $30\text{ m}$.`), isTrue: false,
          explanation: T(r`$y = 0 \iff x(1 - 0{,}05x) = 0 \iff x = 0$ hoặc $x = 20$. Tầm xa là $20\text{ m}$.`, r`$y = 0 \iff x(1 - 0.05x) = 0 \iff x = 0$ or $x = 20$. The range is $20\text{ m}$.`),
        },
        {
          text: T(r`Khi $x = 4\text{ m}$ thì quả bóng ở độ cao $3{,}5\text{ m}$.`, r`When $x = 4\text{ m}$ the ball is at height $3.5\text{ m}$.`), isTrue: false,
          explanation: T(r`$y(4) = -0{,}05 \cdot 16 + 4 = 3{,}2$ (m), không phải $3{,}5$.`, r`$y(4) = -0.05 \cdot 16 + 4 = 3.2$ (m), not $3.5$.`),
        },
      ],
    },
  ],

  // PHẦN III – Trả lời ngắn (4 câu: 2 thông hiểu + 2 vận dụng). Nhận: số nguyên/thập phân/phân số; dấu , hoặc . đều được
  shortAnswer: [
    {
      id: 'sa-1', lv: 'th' as Lv,
      question: T(
        r`Tìm tung độ đỉnh của parabol $y = 2x^2 - 8x + 5$.`,
        r`Find the y-coordinate of the vertex of the parabola $y = 2x^2 - 8x + 5$.`
      ),
      answer: '-3', acceptedAnswers: ['-3', '−3'],
      explanation: T(
        r`Hoành độ đỉnh $-\dfrac{b}{2a} = \dfrac{8}{4} = 2$; tung độ $y(2) = 8 - 16 + 5 = -3$. (Hoặc $-\dfrac{\Delta}{4a} = -\dfrac{24}{8} = -3$ với $\Delta = 64 - 40 = 24$.)`,
        r`The vertex x-coordinate is $-\dfrac{b}{2a} = \dfrac{8}{4} = 2$; the y-coordinate is $y(2) = 8 - 16 + 5 = -3$. (Or $-\dfrac{\Delta}{4a} = -\dfrac{24}{8} = -3$ with $\Delta = 64 - 40 = 24$.)`
      ),
    },
    {
      id: 'sa-2', lv: 'th' as Lv,
      question: T(
        r`Tìm giá trị lớn nhất của hàm số $y = -x^2 + 6x - 4$.`,
        r`Find the maximum value of the function $y = -x^2 + 6x - 4$.`
      ),
      answer: '5', acceptedAnswers: ['5'],
      explanation: T(
        r`$a = -1 < 0$ nên hàm số có giá trị lớn nhất tại đỉnh: $x = 3$, $y(3) = -9 + 18 - 4 = 5$. (Hoặc $y = 5 - (x - 3)^2 \le 5$.)`,
        r`$a = -1 < 0$, so the function has a maximum at the vertex: $x = 3$, $y(3) = -9 + 18 - 4 = 5$. (Or $y = 5 - (x - 3)^2 \le 5$.)`
      ),
    },
    {
      id: 'sa-3', lv: 'vd' as Lv,
      question: T(
        r`Tìm $a$ để parabol $y = ax^2 + 4x + 1$ nhận đường thẳng $x = 2$ làm trục đối xứng.`,
        r`Find $a$ such that the parabola $y = ax^2 + 4x + 1$ has the line $x = 2$ as its axis of symmetry.`
      ),
      answer: '-1', acceptedAnswers: ['-1', '−1'],
      explanation: T(
        r`Trục đối xứng $x = -\dfrac{b}{2a} = -\dfrac{4}{2a} = -\dfrac{2}{a}$. Cho $-\dfrac{2}{a} = 2 \Rightarrow a = -1$.`,
        r`The axis of symmetry is $x = -\dfrac{b}{2a} = -\dfrac{4}{2a} = -\dfrac{2}{a}$. Setting $-\dfrac{2}{a} = 2$ gives $a = -1$.`
      ),
    },
    {
      id: 'sa-4', lv: 'vd' as Lv,
      question: T(
        r`Bác Lan dùng $60\text{ m}$ lưới rào ba mặt của một mảnh vườn hình chữ nhật, mặt còn lại áp vào bờ tường. Tính diện tích lớn nhất của mảnh vườn (đơn vị $\text{m}^2$).`,
        r`Mrs. Lan uses $60\text{ m}$ of mesh to fence three sides of a rectangular garden; the fourth side is against a wall. Find the largest possible area of the garden (in $\text{m}^2$).`
      ),
      answer: '450', acceptedAnswers: ['450'],
      explanation: T(
        r`Gọi $x$ (m) là độ dài mỗi cạnh vuông góc với tường thì cạnh song song với tường dài $60 - 2x$ ($0 < x < 30$). Diện tích $S(x) = x(60 - 2x) = -2x^2 + 60x$.
Đỉnh tại $x = -\dfrac{60}{-4} = 15$, $S(15) = -450 + 900 = 450$. Vậy diện tích lớn nhất là $450\text{ m}^2$.`,
        r`Let $x$ (m) be the length of each side perpendicular to the wall; the side parallel to the wall is $60 - 2x$ ($0 < x < 30$). The area is $S(x) = x(60 - 2x) = -2x^2 + 60x$.
The vertex is at $x = -\dfrac{60}{-4} = 15$, $S(15) = -450 + 900 = 450$. So the largest area is $450\text{ m}^2$.`
      ),
    },
  ],
};

// ---------------------------------------------------------------------
// 7. NGỮ CẢNH CHO GIA SƯ AI (Tab 5) – dán vào systemInstruction
// ---------------------------------------------------------------------
export const TUTOR_CONTEXT = {
  scope: T(
    'Toán 10 – Kết nối tri thức với cuộc sống – Bài 16 Hàm số bậc hai (tr.11–18): khái niệm hàm số bậc hai; bảng giá trị; đồ thị parabol, đỉnh, trục đối xứng; sự biến thiên, giá trị lớn nhất – nhỏ nhất; lập công thức hàm số bậc hai; mô hình thực tế (rơi tự do, ném xiên, doanh thu).',
    'Grade 10 Mathematics – Knowledge Connects with Life – Lesson 16 Quadratic Functions (pp.11–18): the quadratic function; tables of values; parabola graph, vertex, axis of symmetry; monotonicity, maximum and minimum values; finding quadratic formulas; real-life models (free fall, oblique throw, revenue).'
  ),
  outOfScopeNote: T(
    'Nếu câu hỏi dùng kiến thức của các bài sau (dấu của tam thức bậc hai, bất phương trình bậc hai, phương trình quy về bậc hai) hoặc công thức nghiệm, hãy nói rõ đó là kiến thức mở rộng/ôn lớp 9.',
    'If a question needs later lessons (sign of a quadratic trinomial, quadratic inequalities, equations reducible to quadratics) or the quadratic formula, say clearly that it is extension or Grade 9 review.'
  ),
};
