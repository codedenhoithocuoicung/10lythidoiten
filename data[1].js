/* ============================================================
   NGÂN HÀNG CÂU HỎI — VẬT LÝ
   Cấu trúc mở để bổ sung dần: mỗi chuyên đề có nhiều "tier"
   (mức độ khó), mỗi tier có thể "ready" (đã có nội dung) hay
   chưa. Nạp thêm chuyên đề mới = dán thêm 1 object vào TOPICS,
   không cần sửa app.js.
   ============================================================ */

const NANGLUONG_COBAN = {
  partI: [
    { id: 1, mucdo: "NB", q: "Một vật khối lượng m dao động điều hòa với phương trình li độ x = A·cos(ωt+φ). Biểu thức nào sau đây là đúng đối với động năng của vật?",
      opts: ["Wđ = ½·m·ω²A²·sin²(ωt+φ)", "Wđ = ½·m·ω²A²·cos²(ωt+φ)", "Wđ = ½·m·v²·A²", "Wđ = m·ω·A·sin(ωt+φ)"],
      correct: 0, hint: "Từ v = −Aω sin(ωt+φ) ⟹ Wđ = ½mv². Li độ theo cos thì vận tốc (và động năng) theo sin." },
    { id: 2, mucdo: "NB", q: "Chọn phát biểu SAI khi nói về cơ năng của một vật dao động điều hòa (bỏ qua mọi lực cản):",
      opts: ["Cơ năng tỉ lệ thuận với bình phương biên độ dao động.", "Cơ năng bằng tổng động năng và thế năng tại một thời điểm bất kì.", "Cơ năng biến thiên tuần hoàn theo thời gian với chu kì bằng chu kì dao động.", "Cơ năng có độ lớn bằng động năng cực đại, đồng thời cũng bằng thế năng cực đại."],
      correct: 2, hint: "Cơ năng luôn là một hằng số theo thời gian — không \"biến thiên\" như Wđ, Wt." },
    { id: 3, mucdo: "NB", q: "Trong dao động điều hòa với chu kì T, động năng và thế năng của vật (tính theo VTCB) biến thiên tuần hoàn theo thời gian với chu kì",
      opts: ["T", "2T", "T/2", "4T"], correct: 2,
      hint: "Wđ, Wt ∝ sin², cos²(ωt) nên có chu kì bằng nửa chu kì của sin, cos." },
    { id: 4, mucdo: "TH", q: "Đồ thị động năng Wđ theo li độ x và đồ thị thế năng Wt theo li độ x của một vật dao động điều hòa là hai đường parabol. Nhận định nào sau đây đúng?",
      opts: ["Cả hai đồ thị đều là parabol có bề lõm hướng lên trên.", "Đồ thị Wđ(x) là parabol lõm xuống; đồ thị Wt(x) là parabol lõm lên.", "Đồ thị Wđ(x) là parabol lõm lên; đồ thị Wt(x) là parabol lõm xuống.", "Hai đồ thị đối xứng nhau qua trục hoành Ox."],
      correct: 1, hint: "Wt = ½kx² (hệ số dương trước x² ⟹ lõm lên); Wđ = W0 − Wt (lõm xuống)." },
    { id: 5, mucdo: "TH", q: "Một vật dao động điều hòa với biên độ A, mốc thế năng tại VTCB. Tại vị trí có động năng bằng thế năng, độ lớn li độ của vật bằng",
      opts: ["A/2", "A√2 / 2", "A√3 / 2", "A/4"], correct: 1,
      hint: "Giải ½kx² = ½k(A²−x²) ⟹ |x| = A√2/2. Đừng chọn A/2 chỉ vì đề có ý \"bằng nhau\"." },
    { id: 6, mucdo: "TH", q: "Xét về bản chất vật lí của thế năng trong hai hệ dao động điều hòa quen thuộc, nhận định nào sau đây đúng?",
      opts: ["Thế năng của con lắc lò xo và con lắc đơn đều là thế năng đàn hồi.", "Thế năng của con lắc lò xo là thế năng đàn hồi; con lắc đơn là thế năng trọng trường.", "Thế năng của con lắc lò xo là thế năng trọng trường; con lắc đơn là thế năng đàn hồi.", "Cả hai đều là thế năng trọng trường vì đều chịu tác dụng của trọng lực."],
      correct: 1, hint: "Lò xo → đàn hồi (½kx²); con lắc đơn → trọng trường (mgl(1−cosα))." },
    { id: 7, mucdo: "VD", q: "Một vật dao động điều hòa. Khi vật đi từ vị trí cân bằng ra vị trí biên, phát biểu nào sau đây SAI?",
      opts: ["Động năng của vật giảm dần từ giá trị cực đại về 0.", "Thế năng của vật tăng dần từ 0 đến giá trị cực đại.", "Tốc độ giảm dần, trong khi độ lớn gia tốc tăng dần.", "Trong suốt quá trình đó, tại mọi thời điểm luôn có Wđ > Wt."],
      correct: 3, hint: "Bẫy ở \"mọi thời điểm\": Wđ > Wt chỉ đúng ở nửa đầu (gần VTCB), sai ở nửa sau (gần biên)." },
    { id: 8, mucdo: "VDC", q: "Một con lắc lò xo treo thẳng đứng dao động điều hòa. Nếu tăng biên độ dao động lên 2 lần, giữ nguyên khối lượng và độ cứng lò xo, phát biểu nào sau đây đúng?",
      opts: ["Cơ năng tăng 2 lần; tần số góc không đổi.", "Cơ năng tăng 4 lần; tần số góc không đổi.", "Cơ năng tăng 4 lần; tần số góc tăng 2 lần.", "Cơ năng tăng 2 lần; chu kì giảm 2 lần."],
      correct: 1, hint: "W = ½kA² ∝ A² ⟹ tăng 4 lần. ω = √(k/m) không phụ thuộc A ⟹ không đổi." },
  ],
  partII: [
    { id: 1, graph: "time",
      stem: "Một con lắc lò xo dao động điều hòa theo phương ngang, mốc thế năng tại VTCB, bỏ qua ma sát. Đồ thị bên biểu diễn động năng Wđ (nét liền) và thế năng Wt (nét đứt) theo thời gian t trong một chu kì, trục hoành tính theo T, trục tung tính theo W0. Tại t = 0, vật đang ở vị trí biên.",
      items: [
        { label: "a", text: "Tại thời điểm t = 0, động năng của con lắc bằng 0.", correct: true, hint: "Đúng — đọc trực tiếp từ đồ thị (t=0 là biên nên Wđ=0)." },
        { label: "b", text: "Chu kì biến thiên của hai đồ thị Wđ(t), Wt(t) bằng T/2.", correct: true, hint: "Đúng — sự kiện nền tảng, đọc trực tiếp từ đồ thị." },
        { label: "c", text: "Trong khoảng thời gian từ 0 đến T/4, có duy nhất một thời điểm mà Wđ = Wt, đó là thời điểm t = T/6.", correct: false, hint: "Sai — giải sin²=cos² ⟹ ωt=π/4 ⟹ t=T/8, không phải T/6." },
        { label: "d", text: "Tại thời điểm t = 3T/8, động năng của con lắc lớn hơn thế năng.", correct: false, hint: "Sai — tại t=3T/8 cả hai đều bằng 0,5W0, tức là BẰNG nhau." },
      ] },
    { id: 2, graph: null,
      stem: "Một con lắc đơn có chiều dài dây treo l, khối lượng vật nặng m, dao động điều hòa với biên độ góc α0 nhỏ (α0 ≤ 10°) tại nơi có gia tốc trọng trường g. Chọn mốc thế năng tại VTCB.",
      items: [
        { label: "a", text: "Công thức Wt = mgl(1−cosα) đúng cho mọi giá trị của biên độ góc α0, kể cả khi α0 lớn.", correct: true, hint: "Đúng — công thức hình học chính xác, không phải công thức gần đúng." },
        { label: "b", text: "Khi α0 nhỏ, có thể biến đổi gần đúng Wt ≈ ½mglα²; đây là cơ sở chứng minh con lắc đơn biên độ nhỏ dao động điều hòa.", correct: true, hint: "Đúng — khớp phần chứng minh chuẩn SGK." },
        { label: "c", text: "Cơ năng W = ½mglα0² của con lắc không phụ thuộc vào việc chọn gốc thời gian.", correct: true, hint: "Đúng — cơ năng chỉ phụ thuộc m, g, l, α0." },
        { label: "d", text: "Nếu tăng khối lượng vật nặng lên gấp đôi, giữ nguyên l và α0, thì cơ năng tăng gấp đôi, đồng thời chu kì cũng tăng gấp đôi.", correct: false, hint: "Sai — T=2π√(l/g) không phụ thuộc m nên chu kì KHÔNG đổi." },
      ] },
    { id: 3, graph: null,
      stem: "Một con lắc lò xo treo thẳng đứng dao động điều hòa. Một bạn học sinh đưa ra 4 nhận định sau khi khảo sát Wđ, Wt, W của con lắc. Hãy cho biết mỗi nhận định Đúng hay Sai.",
      items: [
        { label: "a", text: "Cơ năng của hệ vẫn là W = ½kx² + ½mv² = ½kA², không cần cộng thêm thế năng trọng trường riêng, vì trọng lực đã gộp vào khi chọn VTCB làm gốc.", correct: true, hint: "Đúng — điểm hay bị tự làm khó, không cần cộng thêm mgh." },
        { label: "b", text: "Ở vị trí lò xo không biến dạng (chiều dài tự nhiên), động năng của con lắc luôn đạt giá trị cực đại.", correct: false, hint: "Sai — \"lò xo không biến dạng\" ≠ \"VTCB\" khi treo thẳng đứng." },
        { label: "c", text: "Tốc độ trung bình của vật trong một chu kì dao động toàn phần luôn bằng 0.", correct: false, hint: "Sai — tốc độ trung bình = 4A/T ≠ 0. Chỉ vận tốc trung bình mới bằng 0." },
        { label: "d", text: "Trong mỗi một-phần-tư chu kì, khoảng thời gian Wđ > Wt luôn bằng khoảng thời gian Wt > Wđ, và cùng bằng T/8.", correct: true, hint: "Đúng — theo tính đối xứng quanh vị trí |x|=A/√2." },
      ] },
  ],
  partIII: [
    { id: 1, unit: "lần", graph: null, q: "Trong một chu kì dao động điều hòa T (bỏ qua ma sát), động năng và thế năng của vật (so với VTCB) có độ lớn bằng nhau bao nhiêu lần?",
      check: (v) => Math.abs(v - 4) < 1e-6, correctDisplay: "4 lần", hint: "Con số nền tảng — nên nhớ như một dữ kiện lý thuyết." },
    { id: 2, unit: "(không đơn vị)", graph: null, q: "Một vật dao động điều hòa với biên độ A, cơ năng toàn phần W0, mốc thế năng tại VTCB. Tại vị trí x = A/2, tỉ số Wđ/Wt bằng bao nhiêu?",
      check: (v) => Math.abs(v - 3) < 1e-6, correctDisplay: "3", hint: "Wt ∝ x²: tại x=A/2 thì Wt=¼W0 ⟹ Wđ=¾W0 ⟹ tỉ số = 3." },
    { id: 3, unit: "N/m", graph: "numeric", q: "Đồ thị bên biểu diễn động năng Wđ (mJ) của một con lắc lò xo dao động điều hòa theo phương ngang, theo li độ x (cm). Từ đồ thị, hãy xác định độ cứng k của lò xo.",
      check: (v) => Math.abs(v - 50) < 0.5, correctDisplay: "50 N/m", hint: "W0=40mJ tại x=0; Wđ=0 tại x=A=4cm ⟹ k=2W0/A². Nhớ đổi đơn vị trước khi thay số!" },
    { id: 4, unit: "s", graph: null, q: "Con lắc lò xo dao động điều hòa với T = 0,8 s. Tại t1, Wđ gấp 3 lần Wt; tại t2 liền sau đó gần nhất, Wt gấp 3 lần Wđ. Tính giá trị nhỏ nhất có thể của (t2 − t1). (làm tròn 2 chữ số thập phân)",
      check: (v) => Math.abs(v - 0.0667) < 0.015, correctDisplay: "≈ 0,07 s (= T/12)",
      hint: "Wđ=3Wt ⟺ |x|=A/2 (pha π/3, 2π/3, 4π/3, 5π/3). Wt=3Wđ ⟺ |x|=A√3/2 (pha π/6, 5π/6, 7π/6, 11π/6). Khoảng cách góc nhỏ nhất giữa 2 loại điểm kế tiếp là π/6 ⟹ Δt_min = T/12." },
  ],
};

const TOPICS = [
  {
    id: "nangluong-ddhd",
    label: "Năng lượng trong dao động điều hòa",
    grade: 11,
    tiers: [
      { id: "co-ban", label: "Cơ bản", unlockAt: 0, ready: true, data: NANGLUONG_COBAN },
      { id: "nang-cao", label: "Nâng cao", unlockAt: 70, ready: false },
      { id: "chuyen-sau", label: "Chuyên sâu", unlockAt: 80, ready: false },
    ],
  },
];

// Ngân hàng câu hỏi nhanh cho Mục 1 — hiện dùng lại Phần I của các
// chuyên đề đã có; sẽ dày lên khi thêm chuyên đề mới.
const QUICKBANK = TOPICS.flatMap((t) => {
  const ready = t.tiers.find((tr) => tr.ready);
  if (!ready) return [];
  return ready.data.partI.map((q) => ({ ...q, topic: t.label }));
});

const FULLTEST_READY = false; // Mục 3 — khung đã có, nội dung bổ sung sau
