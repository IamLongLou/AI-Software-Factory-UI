# MultiAiChat@LongLou — UI Design Direction Brief

**Phiên bản:** 1.0  
**Mục đích:** Hướng dẫn Google AI Studio tinh chỉnh thiết kế giao diện trên codebase hiện tại.  
**Phạm vi:** UI/UX presentation và bố cục frontend. Không thay đổi backend, workflow engine hoặc hành vi sản phẩm.

---

## 0. Chỉ dẫn quan trọng

Đọc tài liệu này cùng source hiện tại trên nhánh `main` của:

`https://github.com/IamLongLou/AI-Software-Factory/tree/main/projects/multi-ai-chat-desktop`

Bản UI Workbench được tích hợp qua PR #53. Hãy coi code hiện tại trong repository đích là baseline. Không lấy repository `IamLongLou/Long` làm một ứng dụng độc lập để thay thế project Tauri.

**Lưu ý kỹ thuật:** repository `IamLongLou/Long` có `src/host/index.ts` dành cho web preview, dùng localStorage và các thao tác provider giả lập/no-op. Không được chép host giả lập đó vào ứng dụng desktop. Ứng dụng đích phải tiếp tục dùng Tauri host thật trong AI-Software-Factory.

### Mục tiêu của lần thiết kế này

Làm cho MultiAiChat@LongLou trở thành một **Modern AI Productivity Workspace**: hiện đại, gần gũi, dễ sử dụng, có cá tính sản phẩm và đủ tinh tế để người dùng cảm thấy đây là một ứng dụng AI hoàn chỉnh.

Đây là **visual and experience refinement** trên Workbench hiện tại, không phải xây một ứng dụng mới và cũng không phải làm lại workflow.

---

## 1. Product identity — Sản phẩm phải tạo cảm giác gì?

MultiAiChat@LongLou là một không gian làm việc nơi người dùng có thể:

- Làm việc với nhiều nhà cung cấp AI trong cùng một ứng dụng.
- Xem trang AI thực tế trong WebView.
- Trao đổi trong một khu vực hội thoại tập trung.
- Chọn preset để điều phối nhiều AI theo workflow.
- Theo dõi tiến trình, xem lại kết quả và tiếp tục phiên làm việc.

Người dùng không nên cảm thấy họ đang mở một công cụ quản trị kỹ thuật phức tạp. Sự phức tạp của hệ thống cần được tổ chức phía sau một trải nghiệm đơn giản, dễ hiểu.

### Cảm giác thị giác cần đạt

- Thân thiện, hiện đại, chỉn chu và đáng tin cậy.
- Có chiều sâu và cá tính riêng, không giống template dashboard sinh tự động.
- Thoáng ở nơi cần đọc nội dung; gọn ở nơi chứa công cụ điều khiển.
- Các chức năng nâng cao vẫn dễ tìm nhưng không chiếm sự chú ý khi người dùng đang chat.
- WebView AI và AI Chat là hai khu vực quan trọng nhất, phải chiếm phần lớn không gian làm việc.

### Không được biến sản phẩm thành

- Một bản sao IntelliJ IDEA hoặc VS Code.
- Một dashboard quản trị doanh nghiệp với hàng loạt KPI cards.
- Một trang SaaS landing page có hero banner, gradient lớn và các khối marketing.
- Một giao diện “AI-generated template” với card lồng card, badge khắp nơi, icon trang trí, glow/neon và hiệu ứng không có mục đích.

---

## 2. Tham khảo sản phẩm — Học nguyên tắc, không sao chép

Dùng các sản phẩm sau làm nguồn tham khảo theo từng khía cạnh:

| Sản phẩm | Nên học | Không nên sao chép |
|---|---|---|
| **Msty** — https://www.msty.ai/ | Cách tổ chức nhiều AI, nhiều cuộc hội thoại, workspace/project và trải nghiệm AI cộng tác | Không bê nguyên cấu trúc hoặc tên tính năng của Msty |
| **TypingMind** — https://www.typingmind.com/ | Cách trình bày sidebar, model/assistant selection, conversation và tính năng nâng cao mà không làm rối màn hình | Không biến ứng dụng thành danh sách cấu hình model/API |
| **Poe** — https://poe.com/ | Cảm giác thân thiện, dễ bắt đầu, chọn AI/bot và tiếp tục hội thoại | Không đơn giản hóa mất khả năng điều phối đa AI |
| **LobeChat** — https://lobechat.com/ | Cách trình bày nội dung chat, assistant và composer thoáng, dễ đọc | Không bê nguyên phong cách hoặc component |
| **IntelliJ IDEA / VS Code** | Chỉ học cơ chế thanh công cụ bám cạnh, panel đóng/mở, dock và resize | Không dùng ngôn ngữ hình ảnh quá kỹ thuật của IDE làm phong cách chính |

**Quy tắc kết hợp:**

- Msty + TypingMind: tham khảo cách tổ chức sản phẩm multi-AI.
- Poe + LobeChat: tham khảo sự thân thiện và cách trình bày hội thoại.
- IntelliJ/VS Code: chỉ tham khảo cách bố trí bốn cạnh và cơ chế panel.

Kết quả phải là một sản phẩm có bản sắc riêng của MultiAiChat@LongLou.

---

## 3. Bố cục tổng thể — Four-edge AI Workspace

Giữ định hướng Workbench bốn cạnh đã tích hợp trong code hiện tại:

1. **Top bar:** nhận diện ứng dụng, tìm kiếm và hành động cấp ứng dụng.
2. **Left rail + left dock:** điều hướng và phiên hội thoại; có thể thu gọn/mở rộng.
3. **Right rail + right dock:** provider, workflow roles và inspector theo ngữ cảnh; chỉ mở khi cần.
4. **Bottom status/tool window:** trạng thái, Process Trace, Diagnostics và Developer tools; panel đóng mặc định.
5. **Central workspace:** workflow control shelf ở phía trên, bên dưới là hai vùng WebView AI và AI Chat.

### Phân cấp không gian

- WebView AI và AI Chat phải luôn là hai vùng lớn nhất.
- Mặc định hiển thị song song, tỷ lệ khởi điểm gần 50/50; cho phép resize.
- Hai vùng trung tâm phải sử dụng gần hết chiều rộng và chiều cao còn lại của cửa sổ.
- Top bar và bottom status bar nhỏ gọn, không chiếm chiều cao không cần thiết.
- Left/right rail chỉ chiếm một dải hẹp khi dock đóng.
- Left/right dock chỉ mở rộng khi người dùng chọn chức năng tương ứng.
- Bottom tool window đóng mặc định; khi mở phải có thể resize và đóng dễ dàng.
- Workflow shelf là một vùng điều khiển compact, không biến sáu preset thành sáu dashboard cards lớn.

### Sơ đồ mục tiêu

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR: Brand · Global Search · Current status · Replay · Export · Settings          │
├─────┬──────────────────┬───────────────────────────────────────┬──────────────────────┤
│     │                  │ WORKFLOW SHELF                        │                      │
│ L   │ LEFT DOCK        │ Free · Debate · Consult · Coding      │ RIGHT DOCK            │
│ E   │                  │ Roundtable · Brainstorm               │                      │
│ F   │ Sessions         ├──────────────────────┬────────────────┤ Provider / Targets    │
│ T   │ History          │                      │                │ Workflow / Roles      │
│     │                  │ AI WEBVIEW           │ AI CHAT        │ Contextual tools      │
│ R   │ Project area     │                      │                │ (future)              │
│ A   │ (future)         │ Provider's real page │ Transcript     │                      │
│ I   │                  │ / Text View          │ + Composer     │                      │
│ L   │                  │                      │                │                      │
│     │                  │                      │                │                      │
├─────┴──────────────────┴──────────────────────┴────────────────┴──────────────────────┤
│ BOTTOM TOOL WINDOW (closed by default): Process Trace · Diagnostics · Dev tools        │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ STATUS BAR: Ready · Provider readiness · Workflow state · Current session             │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

Sơ đồ trên mô tả vùng chức năng, không phải tỷ lệ pixel bắt buộc. Khi left/right dock mở, hãy bảo đảm WebView và Chat vẫn đủ rộng; không để panel phụ lấn át trung tâm.

---

## 4. Vai trò của từng khu vực

### 4.1 Top bar

Giữ các chức năng hiện có:

- Tên/nhận diện MultiAiChat@LongLou.
- Global Search và phím tắt Ctrl+K.
- Trạng thái sẵn sàng.
- Replay.
- Export Markdown.
- Settings.

Tổ chức theo nhóm rõ ràng. Tránh lặp cùng một hành động ở nhiều vị trí nếu không có lý do tương tác rõ ràng. Không tự xóa hành động hiện có chỉ vì muốn thanh trên gọn hơn; nếu cần chuyển vị trí, phải ghi rõ mapping cũ → mới.

### 4.2 Left rail và left dock

Giữ điều hướng và Session Manager hiện có:

- Danh sách session.
- Tạo session mới.
- Chọn/tiếp tục session.
- Chuyển session.
- Các hành động quản lý session đang được hỗ trợ trong code hiện tại.
- Tìm kiếm liên quan tới hội thoại.

Định hướng trình bày: gần với sidebar của một AI workspace, dễ quét và nhẹ nhàng. Ưu tiên danh sách hội thoại rõ ràng, trạng thái phiên tinh tế, menu hành động gọn. Không biến mỗi session thành một card to.

Các mục Project Explorer, Research, Evidence, Builder Artifacts chỉ là vị trí mở rộng tương lai; không tạo nút giả hoặc hành động chưa được triển khai.

### 4.3 Workflow shelf

Giữ đủ sáu preset hiện có:

- Free.
- Debate.
- Consult.
- Coding.
- Roundtable.
- Brainstorm.

Yêu cầu thiết kế:

- Hiển thị thành một nhóm lựa chọn gọn, dễ hiểu, có selected state rõ.
- Có thể dùng segmented controls, compact tiles hoặc selector có biểu tượng nhỏ; không mặc định dùng sáu card lớn.
- Tên preset và mô tả vẫn phải truy cập được.
- Thông tin về số AI, số lượt, thời gian ước tính và tài nguyên phải được giữ ở vị trí phù hợp, có thể là phần chi tiết/inspector.
- Không thay đổi semantics hoặc cách chạy preset.

### 4.4 AI WebView

Đây là vùng làm việc chính, không phải một card preview nhỏ.

Giữ các khả năng hiện có:

- Chọn provider đang được Focus.
- Hiển thị native provider WebView thật.
- Chuyển Real Page / Text View theo hành vi hiện tại.
- Các thao tác mở provider, đăng nhập, mở đăng nhập ngoài, reload/reconnect và các provider actions đang có.
- Hiển thị trạng thái provider, bridge, adapter và thông báo lỗi tương ứng.
- Các thao tác/chi tiết báo lỗi adapter hiện có.

Thiết kế phải làm vùng WebView rộng, cao, ít khung trang trí. Header của vùng này ngắn gọn: tên provider, trạng thái, lựa chọn provider và các hành động cần thiết.

### 4.5 AI Chat

Đây là vùng làm việc chính thứ hai.

Giữ các khả năng hiện có:

- Transcript hội thoại tập trung.
- Tin nhắn người dùng và phản hồi theo provider.
- Hiển thị Markdown và nội dung phản hồi đang streaming/đã hoàn tất.
- Lọc theo người gửi/provider.
- Cuộn transcript và giữ hành vi theo dõi cuối nội dung hiện tại.
- Composer nhiều dòng.
- Gửi và hủy workflow khi đang chạy.
- Chèn tệp/kéo thả các loại tệp văn bản đang được hỗ trợ, hiển thị và gỡ tệp đã chọn.
- Các thông báo trạng thái, lỗi, checkpoint và adapter notice hiện có.

Composer phải dễ nhìn và dễ thao tác, neo ở đáy vùng chat. Không để các panel phụ hoặc badge chiếm phần lớn diện tích transcript.

### 4.6 Right dock

Giữ các nhóm công cụ hiện có trong RightToolWindow:

- Quản lý AI Providers.
- Bật/tắt provider.
- Provider standby.
- Workflow targets tham gia lượt chạy.
- Workflow & Roles / phân vai.
- Adapter access/permission details nếu đang được component hiện tại cung cấp.

Phân biệt rõ năm khái niệm, không gộp thành một trạng thái:

1. **Enabled Provider:** dịch vụ AI được bật trong ứng dụng.
2. **Standby Provider:** AI dự phòng.
3. **Workflow Target:** AI tham gia lượt chạy hiện tại.
4. **Focus Provider:** AI đang hiển thị trong WebView.
5. **Workflow Role:** vai trò AI được gán trong preset.

Right dock đóng mặc định hoặc giữ trạng thái đã lưu theo hành vi hiện tại. Khi mở, phải rõ ràng và không che khuất native WebView một cách gây lỗi.

### 4.7 Bottom tool window và status bar

Giữ:

- Process Trace.
- Diagnostics/event log.
- Developer Echo chỉ trong development mode.
- Trạng thái sẵn sàng, provider count, workflow status và session hiện tại.

Developer Echo là công cụ phát triển, không phải nội dung chat. Giữ chức năng, đặt trong Dev tool window và không làm nó xuất hiện chen vào transcript người dùng.

Bottom tool window đóng mặc định, có tabs, resize và close theo code hiện tại.

### 4.8 Dialogs và tình huống đặc biệt

Không được làm mất hoặc làm giảm khả năng sử dụng của các thành phần:

- Global Search Dialog.
- Session Switcher.
- Settings Modal.
- Preflight Dialog.
- Step Timeout Dialog.
- Checkpoint Card/Notice.
- Replay/Snapshot panel.
- Report Preview/Adapter error notice.
- Các thông báo lỗi/thành công hiện có.

Các dialog phải có phân cấp nội dung, hành động chính/phụ, trạng thái focus và keyboard interaction nhất quán.

---

## 5. Workflow backend — chỉ trình bày, tuyệt đối không viết lại

UI phải phản ánh đúng workflow engine hiện tại. Các chi tiết dưới đây giúp thiết kế cách hiển thị; source trong `src/workflow/graph/` và test hiện tại mới là nguồn sự thật cuối cùng.

| Preset | Cách tổ chức tiến trình cần phản ánh |
|---|---|
| Free | Các provider mục tiêu trả lời độc lập/song song theo graph hiện tại |
| Debate | Giữ đúng các bước Pro, Con, Judge và Synthesis cùng các đóng góp ban đầu của provider theo graph hiện tại |
| Consult | Hai phản hồi đầu độc lập/song song, tiếp theo Review và Final theo graph hiện tại |
| Coding | Giữ nguyên chuỗi 8 bước và quan hệ phụ thuộc |
| Roundtable | 5 vòng, từng provider tham gia theo thứ tự/graph hiện tại |
| Brainstorm | 12 vòng, 5 giai đoạn, giữ cách luân phiên và ngữ cảnh tích lũy theo graph hiện tại |

Bảo toàn toàn bộ hành vi hiện có liên quan đến:

- Preflight và điều kiện provider sẵn sàng.
- Provider selection và role assignment.
- Sequential/parallel dependency.
- Streaming và process trace events.
- Timeout, Retry, Skip, Cancel.
- Checkpoint và xác nhận bước tiếp theo.
- Snapshot, Replay, session checkpoint và conversation continuity.
- Response language policy.

**Không được chuyển workflow thành một flow khác chỉ để UI trông đơn giản hơn.** UI có thể tóm tắt tiến trình theo cách dễ hiểu, nhưng phải dựa trên event/state thật đang có; không tự tạo tiến trình giả hoặc số liệu giả.

---

## 6. Visual language — Ngôn ngữ thiết kế

### 6.1 Phong cách chính

**Modern AI Productivity Workspace** — không phải Engineering IDE.

Giao diện cần có chất lượng của một sản phẩm AI hiện đại dành cho người dùng làm việc hàng ngày:

- Tự nhiên, thân thiện, gọn gàng.
- Tinh tế nhưng không lạnh lẽo hoặc quá kỹ thuật.
- Có nhận diện riêng, không phải tập hợp component mặc định.
- Ưu tiên nội dung và thao tác hơn trang trí.

### 6.2 Typography

- Giữ và sử dụng có chủ đích font hiện có trong project; không tự ý thay font toàn hệ thống.
- Phân cấp rõ giữa app title, section heading, body, label và helper text.
- Không dùng quá nhiều cỡ chữ gần nhau.
- Tránh chữ phụ quá nhỏ hoặc tương phản thấp.
- Nội dung chat dài phải dễ đọc, line-height hợp lý.
- Không viết hoa toàn bộ nhãn nếu không cần thiết.

### 6.3 Màu sắc

- Giữ hỗ trợ theme hiện có (light/dark hoặc theme setting đang có).
- Dùng nền trung tính và các cấp surface có phân biệt nhẹ.
- Màu accent chỉ dùng để biểu thị hành động chính, selected/focus và nhận diện thương hiệu.
- Màu success/warning/error dùng đúng ngữ nghĩa.
- Không phủ accent lên mọi border, button và panel.
- Không sử dụng neon, glow hoặc gradient lớn làm đặc điểm mặc định.

Không áp đặt một palette mới trước khi kiểm kê theme/token đang có. Hãy tận dụng và chuẩn hóa các CSS variables hiện hữu nếu phù hợp.

### 6.4 Spacing và density

- Có nhịp khoảng cách nhất quán; ưu tiên bội số 4px.
- Nhóm điều khiển liên quan đặt gần nhau; nhóm khác nhau có khoảng cách rõ.
- Giữ mật độ đủ để làm việc, nhưng không ép chữ và button sát nhau.
- Tránh khoảng trống vô nghĩa và các khối lớn chỉ chứa một nhãn.
- Không tăng padding đồng loạt khiến WebView/Chat nhỏ đi.

### 6.5 Cards, panels và borders

- Không biến mọi nhóm nội dung thành card.
- Chỉ dùng card khi nội dung thực sự là một đơn vị độc lập.
- Panel chính nên được phân cấp bằng bề mặt và layout, không cần border dày.
- Hạn chế card lồng card, border lồng border và shadow mạnh.
- Bo góc vừa phải, nhất quán theo component role.

### 6.6 Buttons, icons và states

- Một hệ icon nhất quán, dùng icon để hỗ trợ nhận diện hành động, không dùng làm trang trí.
- Button có hierarchy: primary, secondary, quiet/tertiary, danger.
- Các nút cùng cấp có chiều cao, căn chỉnh icon/text và khoảng cách nhất quán.
- Hover, active, selected, focus-visible, disabled và loading phải phân biệt rõ.
- Không biến mọi button thành pill hoặc outlined control giống nhau.
- Tooltip/accessible label có cho icon-only controls.

### 6.7 Chuyển động

- Chuyển động ngắn, có mục đích: mở/đóng dock, đổi tab, loading.
- Không dùng animation liên tục hoặc hiệu ứng làm phân tán sự chú ý.
- Tôn trọng `prefers-reduced-motion`.

---

## 7. Những dấu hiệu “AI-generated UI” cần tránh

Không sử dụng các công thức sau nếu không có lý do chức năng rõ ràng:

- Mọi thứ đều là card, kể cả những nhóm điều khiển nhỏ.
- Card lồng trong card.
- Quá nhiều badge/chip/status label cùng lúc.
- Gradient xanh-tím, glow, neon border hoặc glassmorphism trên toàn giao diện.
- Icon lớn đặt trên từng card chỉ để lấp chỗ trống.
- Những vùng hero/banner quá lớn trong một desktop workbench.
- Typography tùy tiện: nhiều font, nhiều weight hoặc chữ phụ rất nhỏ.
- Các nút cùng chức năng nhưng mỗi nơi một kiểu.
- Các cột/cột card cân đối máy móc dù nội dung không có độ quan trọng ngang nhau.
- Panel phụ lớn hơn vùng làm việc chính.
- Hiệu ứng hover/animation chỉ để làm giao diện có vẻ “sống động”.

Trước khi thêm một thành phần, hãy tự hỏi: **Nó giúp người dùng hiểu, quyết định hoặc thao tác tốt hơn ở điểm nào?** Nếu không có câu trả lời cụ thể, không thêm.

---

## 8. Quy tắc bảo toàn source và chức năng

### Được phép chỉnh

- CSS/design tokens/typography/color/spacing/radius/shadow.
- ClassName và style phục vụ trình bày.
- JSX presentation hierarchy khi thật sự cần để bố trí lại UI.
- Cách nhóm và vị trí hiển thị component trong Workbench, với điều kiện giữ nguyên chức năng và quan hệ tương tác.
- Component trình bày mới nếu dùng lại state, props, callbacks và host API hiện có.

### Không được tự ý chỉnh

- `src/workflow/**`.
- `src/bridge/**`.
- `src/host/index.ts`.
- `src-tauri/**`.
- Provider adapters và adapter configuration.
- `shared/constants.ts`, `shared/types.ts` nếu không có lý do được duyệt.
- Workflow graph, execution order, event protocol, persistence schema.
- `package.json`, `pnpm-lock.yaml`, Vite/TypeScript/Tailwind configuration hoặc dependency nếu không có lý do bắt buộc và được duyệt.

### Không được làm

- Xóa nút hoặc chức năng vì nghĩ rằng ít dùng.
- Thay callback thật bằng demo/no-op.
- Thêm nút tương lai nhưng không có chức năng.
- Thay native WebView bằng iframe hoặc ảnh minh họa.
- Thay Tauri host bằng mock web-preview host.
- Thay đổi điều kiện sendability, preflight, timeout, retry, cancel hoặc checkpoint.
- Thay đổi cách lưu session/snapshot/replay.
- Refactor code ngoài phạm vi UI.

Nếu phát hiện lỗi trong logic hiện tại, ghi nhận vào danh sách issue riêng; không tự sửa trong đợt visual redesign.

---

## 9. Quy trình làm việc bắt buộc với AI Studio

### Giai đoạn 0 — Audit, chưa sửa code

Đọc source hiện tại và trả về:

1. Sơ đồ component/layout thực tế sau PR #53.
2. Danh sách tất cả nút, panel, dialog và chức năng hiện có.
3. Bảng mapping component hiện tại → vùng bố cục mục tiêu.
4. Những tương tác/state/callback đi kèm từng component.
5. File dự kiến chỉnh sửa và lý do.
6. File/backend/workflow bị loại khỏi phạm vi.
7. Rủi ro đối với native WebView bounds, overlay, resizer, persistence và responsive layout.
8. Các điểm không khớp hoặc thiếu bằng chứng cần xác minh.

**Không sửa file trong giai đoạn này.** Chờ người dùng duyệt mapping và kế hoạch.

### Giai đoạn 1 — Design system proposal

Trình bày trước khi triển khai:

- Palette và semantic tokens, tương thích theme hiện có.
- Typography scale.
- Spacing scale.
- Button hierarchy.
- Input/select/dropdown style.
- Panel/dock style.
- Icon rules.
- Hover/focus/selected/disabled/loading/error states.
- Một trang mẫu hoặc screenshot concept cho chính layout này.

Không tạo dashboard hoặc mockup xa rời component hiện có.

### Giai đoạn 2 — Visual refinement

Triển khai theo từng nhóm nhỏ:

1. Global shell, typography, colors, spacing.
2. Top bar, activity rails, left/right docks, bottom status/tool window.
3. Workflow shelf và provider controls.
4. WebView và Chat, transcript và composer.
5. Dialogs, menus, notification và các trạng thái đặc biệt.

Sau mỗi nhóm:

- Liệt kê file đã sửa.
- Nêu rõ chỉ thay đổi trình bày nào.
- Xác nhận callback/state/behavior liên quan không đổi.
- Cung cấp screenshot trước/sau cùng độ phân giải.

### Giai đoạn 3 — Kiểm thử và nghiệm thu

Chạy các lệnh kiểm tra được cấu hình trong project đích, tối thiểu `pnpm verify` nếu môi trường đáp ứng.

Kiểm tra desktop app thật, không chỉ browser preview.

---

## 10. Acceptance criteria — Điều kiện nghiệm thu

### Layout

- Bốn cạnh được tổ chức rõ; rails sát cạnh cửa sổ.
- Left/right rails thu gọn được; dock mở/đóng theo chức năng hiện có.
- Bottom panel đóng mặc định và có thể mở/resize/đóng.
- WebView và AI Chat là hai vùng lớn nhất, hiển thị song song mặc định.
- Không có khoảng trống lớn vô nghĩa, chồng lấn hoặc clipping.
- Workflow shelf gọn nhưng đủ nhận diện sáu preset.

### Functionality

- Tất cả chức năng UI hiện có được giữ và hoạt động.
- Không có nút chỉ còn hình thức nhưng mất callback.
- Provider enable/standby/target/focus/role không bị nhập nhằng.
- WebView thật tiếp tục chạy bằng Tauri host.
- Thay đổi kích thước panel cập nhật native WebView bounds chính xác.
- Session, replay, snapshots, checkpoint, preflight, timeout, retry/skip/cancel giữ nguyên hành vi.
- Transcript, filter, Markdown, streaming, composer và file insertion giữ nguyên.
- Diagnostics/Developer Echo giữ chức năng và đúng nơi hiển thị.

### Visual quality

- Giao diện giống một AI productivity product có chủ đích, không giống generic admin dashboard.
- Thân thiện hơn IDE nhưng vẫn đủ mạnh cho người dùng nâng cao.
- Không lạm dụng card, badge, gradient, glow và viền.
- Typography dễ đọc, spacing nhất quán.
- Button/input/panel cùng vai trò có quy tắc thống nhất.
- Light/dark/theme hiện có vẫn hoạt động.
- Có trạng thái loading, empty, error, disabled và focus rõ ràng.

### Viewport checks

Kiểm tra ít nhất ở:

- 1280 × 800.
- 1440 × 900.
- 1920 × 1080.

Ở mọi kích thước, hai vùng WebView và Chat không được bị ép thành panel nhỏ không sử dụng được. Có thể điều chỉnh dock và density theo chiều rộng nhưng không tự ý xóa chức năng.

---

## 11. Prompt khởi động dành cho Google AI Studio

Sử dụng đoạn prompt dưới đây sau khi upload tài liệu này và cung cấp quyền đọc source repository.

> Bạn đang làm việc trên MultiAiChat@LongLou trong repository AI-Software-Factory. Hãy đọc toàn bộ tài liệu `MultiAiChat_UI_Design_Direction_Brief.md` trước khi phân tích code.
>
> Mục tiêu là chuyển giao diện hiện tại thành **Modern AI Productivity Workspace**: thân thiện, hiện đại, tinh tế và có bản sắc của một sản phẩm multi-AI dành cho người dùng. Hãy học cách tổ chức multi-AI workspace từ Msty/TypingMind, sự dễ tiếp cận từ Poe, cách trình bày hội thoại từ LobeChat. Chỉ học cơ chế bốn cạnh/dock/resize từ IntelliJ hoặc VS Code; tuyệt đối không biến giao diện thành bản sao IDE kỹ thuật.
>
> Giữ Four-edge Workbench hiện có: top bar, left rail/dock, right rail/dock, bottom status/tool window. Hai vùng trung tâm AI WebView và AI Chat phải chiếm phần lớn không gian, hiển thị song song mặc định. Workflow shelf chứa sáu preset gọn gàng, không biến thành sáu card lớn.
>
> Bảo toàn toàn bộ chức năng UI, state, props, callbacks, provider interactions, session, replay, snapshot, checkpoint, preflight, timeout, composer, attachments, diagnostics và các dialog hiện tại. Không sửa backend, Rust/Tauri, host, bridge, provider adapters hoặc workflow engine. Không thay native WebView bằng iframe/mock. Không thay host Tauri thật bằng host preview của repository `IamLongLou/Long`.
>
> **Bước đầu tiên chỉ được audit, chưa được sửa code.** Hãy lập component/function inventory, mapping vị trí cũ sang vùng mới, danh sách file cần sửa, các rủi ro kỹ thuật và Design System proposal. Chờ tôi duyệt trước khi triển khai.
>
> Không được giản lược yêu cầu thành một dashboard template. Không tự thêm/xóa chức năng. Mọi thay đổi phải có lý do UX rõ ràng và phải được kiểm chứng bằng screenshot cùng test.

---

## 12. Nguyên tắc cuối cùng

**Bên trong có thể phức tạp; trải nghiệm bên ngoài phải tự nhiên.**

MultiAiChat@LongLou không cần trông giống một IDE để có khả năng mở rộng như IDE. Nó cần giữ không gian làm việc bốn cạnh có tổ chức, nhưng thể hiện bằng ngôn ngữ thiết kế của một sản phẩm AI hiện đại, thân thiện và dễ dùng.

WebView và Chat là nơi người dùng làm việc. Các rail, dock, workflow controls và diagnostics là công cụ hỗ trợ — không được cạnh tranh với hai vùng trung tâm này.
