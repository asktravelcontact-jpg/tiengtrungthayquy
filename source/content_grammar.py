# Mỗi mẫu: (tiêu đề, công thức, ghi chú, từ khóa để luyện điền, [(zh, pinyin, vi), ...])
G = {
1: [
 ("Chào hỏi với 好", "Người + 好 ／ Người + 您好", "你好 dùng với bạn bè, người ngang tuổi hoặc nhỏ hơn. 您好 lịch sự hơn, dùng với người lớn tuổi, người mới gặp, người có chức vụ.", "好", [
  ("你好，阿美！", "Nǐ hǎo, Ā Měi!", "Chào A Mỹ!"),
  ("王先生好！", "Wáng xiānshēng hǎo!", "Chào ông Vương!"),
  ("李老師，您好！", "Lǐ lǎoshī, nín hǎo!", "Em chào thầy Lý ạ!"),
  ("大家好！", "Dàjiā hǎo!", "Chào mọi người!")]),
 ("Câu hỏi với 嗎", "Câu trần thuật + 嗎？", "Thêm 嗎 vào cuối câu khẳng định hoặc phủ định để thành câu hỏi có/không. Trật tự từ giữ nguyên.", "嗎", [
  ("你是陳月美小姐嗎？", "Nǐ shì Chén Yuèměi xiǎojiě ma?", "Bạn có phải là cô Trần Nguyệt Mỹ không?"),
  ("你來接我們嗎？", "Nǐ lái jiē wǒmen ma?", "Bạn đến đón chúng tôi à?"),
  ("他不姓陳嗎？", "Tā bú xìng Chén ma?", "Anh ấy không họ Trần à?")]),
 ("Phủ định với 不", "Chủ ngữ + 不 + Động từ", "不 đứng trước động từ để phủ định. Trả lời ngắn chỉ cần nhắc lại động từ: 是。／不是。", "不", [
  ("他不是李先生。", "Tā bú shì Lǐ xiānshēng.", "Anh ấy không phải là ông Lý."),
  ("不是，他不是李先生。", "Bú shì, tā bú shì Lǐ xiānshēng.", "Không, anh ấy không phải ông Lý."),
  ("他不姓王。", "Tā bú xìng Wáng.", "Anh ấy không họ Vương.")]),
 ("Giới thiệu họ tên", "我姓 + họ，叫 + tên ／ 我是 + họ tên", "姓 chỉ nói họ, 叫 nói tên hoặc cả họ tên.", "叫", [
  ("我姓王，叫開文。", "Wǒ xìng Wáng, jiào Kāiwén.", "Tôi họ Vương, tên là Khai Văn."),
  ("我是李明華。", "Wǒ shì Lǐ Mínghuá.", "Tôi là Lý Minh Hoa."),
  ("這是王先生。", "Zhè shì Wáng xiānshēng.", "Đây là ông Vương.")]),
],
2: [
 ("Câu hỏi chính phản A不A", "Chủ ngữ + V 不 V + Tân ngữ？", "Lặp động từ (hoặc tính từ) ở dạng khẳng định + phủ định. Không thêm 嗎 vào cuối. Động từ hai âm tiết có thể nói 喜不喜歡.", "不", [
  ("你要不要喝咖啡？", "Nǐ yào bú yào hē kāfēi?", "Bạn có muốn uống cà phê không?"),
  ("這是不是烏龍茶？", "Zhè shì bú shì wūlóngchá?", "Đây có phải trà Ô Long không?"),
  ("臺灣人喜歡不喜歡喝茶？", "Táiwān rén xǐhuān bù xǐhuān hē chá?", "Người Đài Loan có thích uống trà không?")]),
 ("很 + Tính từ", "Chủ ngữ + 很 + Tính từ", "Trong tiếng Trung, tính từ làm vị ngữ thường cần 很 đứng trước, không dùng 是.", "很", [
  ("烏龍茶很好喝。", "Wūlóngchá hěn hǎohē.", "Trà Ô Long rất ngon."),
  ("我們很好。", "Wǒmen hěn hǎo.", "Chúng tôi rất khỏe."),
  ("他很喜歡臺灣。", "Tā hěn xǐhuān Táiwān.", "Anh ấy rất thích Đài Loan.")]),
 ("Câu hỏi tỉnh lược với 呢", "Câu 1，Người 2 + 呢？", "Hỏi lại cùng nội dung với người khác: \"còn ... thì sao?\"", "呢", [
  ("我要喝茶，你呢？", "Wǒ yào hē chá, nǐ ne?", "Tôi muốn uống trà, còn bạn?"),
  ("他是美國人，你呢？", "Tā shì Měiguó rén, nǐ ne?", "Anh ấy là người Mỹ, còn bạn?"),
  ("你喜歡喝茶，咖啡呢？", "Nǐ xǐhuān hē chá, kāfēi ne?", "Bạn thích uống trà, còn cà phê thì sao?")]),
 ("Hỏi quốc tịch", "Chủ ngữ + 是 + 哪國人？", "Trả lời: 我是 + tên nước + 人。", "哪", [
  ("你是哪國人？", "Nǐ shì nǎ guó rén?", "Bạn là người nước nào?"),
  ("我是美國人。", "Wǒ shì Měiguó rén.", "Tôi là người Mỹ."),
  ("他不是日本人。", "Tā bú shì Rìběn rén.", "Anh ấy không phải người Nhật.")]),
 ("Câu hỏi với 什麼", "Chủ ngữ + V + 什麼 (+ Danh từ)？", "什麼 đứng đúng vị trí của thông tin cần hỏi, không đảo lên đầu câu.", "什麼", [
  ("這是什麼茶？", "Zhè shì shénme chá?", "Đây là trà gì?"),
  ("你要喝什麼？", "Nǐ yào hē shénme?", "Bạn muốn uống gì?")]),
],
3: [
 ("的 chỉ sở hữu", "Người / Danh từ + 的 + Danh từ", "Với người thân và tổ chức thân thuộc có thể bỏ 的: 我媽媽, 我們老師.", "的", [
  ("我的書", "wǒ de shū", "sách của tôi"),
  ("李老師的姐姐", "Lǐ lǎoshī de jiějie", "chị gái của thầy Lý"),
  ("我媽媽", "wǒ māma", "mẹ tôi (bỏ 的)")]),
 ("的 nối tính từ với danh từ", "(很) + Tính từ + 的 + Danh từ", "Tính từ hai âm tiết hoặc có 很 phía trước cần 的.", "的", [
  ("很漂亮的房子！", "Hěn piàoliang de fángzi!", "Ngôi nhà đẹp quá!"),
  ("好喝的咖啡", "hǎohē de kāfēi", "cà phê ngon"),
  ("漂亮的小姐", "piàoliang de xiǎojiě", "cô gái xinh đẹp")]),
 ("有 ／ 沒有", "Chủ ngữ + 有 / 沒有 + Danh từ", "Phủ định của 有 luôn là 沒有, không nói 不有.", "沒有", [
  ("你家有很多照片。", "Nǐ jiā yǒu hěn duō zhàopiàn.", "Nhà bạn có nhiều ảnh quá."),
  ("他沒有房子。", "Tā méiyǒu fángzi.", "Anh ấy không có nhà."),
  ("我沒有兄弟姐妹。", "Wǒ méiyǒu xiōngdì jiěmèi.", "Tôi không có anh chị em.")]),
 ("Câu hỏi 有沒有", "Chủ ngữ + 有沒有 + Danh từ？", "Dạng chính phản của 有.", "有沒有", [
  ("你們有沒有烏龍茶？", "Nǐmen yǒu méiyǒu wūlóngchá?", "Các bạn có trà Ô Long không?"),
  ("你有沒有兄弟姐妹？", "Nǐ yǒu méiyǒu xiōngdì jiěmèi?", "Bạn có anh chị em không?")]),
 ("都 (đều)", "Chủ ngữ (số nhiều) + 都 + (不/沒) + Động từ", "都 đứng sau chủ ngữ, trước động từ. 都不: tất cả đều không. 不都: không phải tất cả.", "都", [
  ("我家人都很喜歡照相。", "Wǒ jiārén dōu hěn xǐhuān zhàoxiàng.", "Gia đình tôi đều rất thích chụp ảnh."),
  ("我們都是美國人。", "Wǒmen dōu shì Měiguó rén.", "Chúng tôi đều là người Mỹ."),
  ("我們都沒有哥哥。", "Wǒmen dōu méiyǒu gēge.", "Chúng tôi đều không có anh trai.")]),
],
4: [
 ("Số từ + Lượng từ + Danh từ", "(這/那/哪) + Số + Lượng từ + Danh từ", "Giữa số và danh từ bắt buộc có lượng từ. 個 dùng chung cho người và nhiều vật; 張 cho vật phẳng như ảnh, giấy.", "個", [
  ("一個哥哥", "yí ge gēge", "một người anh trai"),
  ("兩張好看的照片", "liǎng zhāng hǎokàn de zhàopiàn", "hai tấm ảnh đẹp"),
  ("哪三個人？", "Nǎ sān ge rén?", "Ba người nào?")]),
 ("兩 và 二", "兩 + Lượng từ + Danh từ", "Khi đếm số lượng (hai cái, hai người) dùng 兩; khi đọc con số, số thứ tự dùng 二.", "兩", [
  ("我有兩個妹妹。", "Wǒ yǒu liǎng ge mèimei.", "Tôi có hai em gái."),
  ("兩張照片", "liǎng zhāng zhàopiàn", "hai tấm ảnh")]),
 ("Hỏi số lượng với 幾", "Chủ ngữ + 有 + 幾 + Lượng từ + Danh từ？", "幾 hỏi số lượng nhỏ (thường dưới 10), luôn đi kèm lượng từ.", "幾", [
  ("你家有幾個人？", "Nǐ jiā yǒu jǐ ge rén?", "Nhà bạn có mấy người?"),
  ("我家有五個人。", "Wǒ jiā yǒu wǔ ge rén.", "Nhà tôi có năm người."),
  ("你有幾張照片？", "Nǐ yǒu jǐ zhāng zhàopiàn?", "Bạn có mấy tấm ảnh?")]),
 ("Hỏi tên", "你叫什麼名字？", "Lịch sự hơn với người lớn: 您貴姓？", "什麼", [
  ("你叫什麼名字？", "Nǐ jiào shénme míngzi?", "Bạn tên là gì?"),
  ("我叫誠一。", "Wǒ jiào Chéngyī.", "Tôi tên là Thành Nhất.")]),
],
5: [
 ("Trạng ngữ thời gian", "Thời gian + Chủ ngữ + V ／ Chủ ngữ + Thời gian + V", "Từ chỉ thời gian đứng trước hoặc ngay sau chủ ngữ, không đứng cuối câu như tiếng Việt. Sắp xếp từ lớn đến nhỏ: năm - tháng - ngày - buổi.", "明天", [
  ("我們今天去看電影。", "Wǒmen jīntiān qù kàn diànyǐng.", "Hôm nay chúng tôi đi xem phim."),
  ("明天早上我們去踢足球。", "Míngtiān zǎoshang wǒmen qù tī zúqiú.", "Sáng mai chúng ta đi đá bóng."),
  ("週末他要去打籃球。", "Zhōumò tā yào qù dǎ lánqiú.", "Cuối tuần anh ấy muốn đi chơi bóng rổ.")]),
 ("去 + Động từ", "Chủ ngữ + (不) + 去 + V + O", "Đi đâu đó để làm việc gì.", "去", [
  ("我去打網球。", "Wǒ qù dǎ wǎngqiú.", "Tôi đi đánh tennis."),
  ("明天早上我不去游泳。", "Míngtiān zǎoshang wǒ bú qù yóuyǒng.", "Sáng mai tôi không đi bơi."),
  ("你們常去吃越南菜嗎？", "Nǐmen cháng qù chī Yuènán cài ma?", "Các bạn có hay đi ăn món Việt không?")]),
 ("Câu chủ đề", "Chủ đề，Chủ ngữ + (都) + V", "Đưa tân ngữ lên đầu câu làm chủ đề để nhấn mạnh hoặc bình luận về nó.", "都", [
  ("越南菜，我常吃。", "Yuènán cài, wǒ cháng chī.", "Món Việt thì tôi hay ăn."),
  ("打棒球，我不喜歡。", "Dǎ bàngqiú, wǒ bù xǐhuān.", "Chơi bóng chày thì tôi không thích."),
  ("哥哥、姐姐，我都沒有。", "Gēge, jiějie, wǒ dōu méiyǒu.", "Anh trai, chị gái thì tôi đều không có.")]),
 ("Vị trí của 也, 都, 常", "Chủ ngữ + 也 / 都 / 常 + V", "Ba phó từ này đứng trước động từ. Khi đi cùng nhau: 也都, 也常. Với phủ định: 也不, 不常, 都不 / 不都.", "也", [
  ("我常打籃球，也常踢足球。", "Wǒ cháng dǎ lánqiú, yě cháng tī zúqiú.", "Tôi hay chơi bóng rổ, cũng hay đá bóng."),
  ("他們也都是日本人。", "Tāmen yě dōu shì Rìběn rén.", "Họ cũng đều là người Nhật."),
  ("我不常看電影。", "Wǒ bù cháng kàn diànyǐng.", "Tôi không hay xem phim.")]),
 ("Gợi ý với 吧", "Câu đề nghị + 吧", "吧 ở cuối câu làm lời đề nghị nhẹ nhàng: \"... nhé, ... đi\".", "吧", [
  ("我們去喝咖啡吧。", "Wǒmen qù hē kāfēi ba.", "Chúng mình đi uống cà phê nhé."),
  ("我們打網球吧！", "Wǒmen dǎ wǎngqiú ba!", "Chúng mình chơi tennis đi!")]),
 ("Đề nghị với 怎麼樣", "Lời đề nghị，怎麼樣？", "Hỏi ý kiến người nghe về một đề nghị: \"... được không?\"", "怎麼樣", [
  ("我們早上去踢足球，怎麼樣？", "Wǒmen zǎoshang qù tī zúqiú, zěnmeyàng?", "Sáng mai chúng mình đi đá bóng, được không?"),
  ("我覺得踢足球很好玩。", "Wǒ juéde tī zúqiú hěn hǎowán.", "Tôi thấy đá bóng rất vui.")]),
],
6: [
 ("Câu hỏi lựa chọn với 還是", "A 還是 B？", "Đưa ra hai lựa chọn để người nghe chọn. Không thêm 嗎 ở cuối.", "還是", [
  ("你想看美國電影還是臺灣電影？", "Nǐ xiǎng kàn Měiguó diànyǐng háishì Táiwān diànyǐng?", "Bạn muốn xem phim Mỹ hay phim Đài Loan?"),
  ("你要喝茶還是喝咖啡？", "Nǐ yào hē chá háishì hē kāfēi?", "Bạn muốn uống trà hay cà phê?")]),
 ("想 + Động từ", "Chủ ngữ + (不) + 想 + V", "想 đứng trước động từ, nghĩa là \"muốn\".", "想", [
  ("美國電影、臺灣電影，我都想看。", "Měiguó diànyǐng, Táiwān diànyǐng, wǒ dōu xiǎng kàn.", "Phim Mỹ hay phim Đài Loan, mình đều muốn xem."),
  ("我不想吃晚飯。", "Wǒ bù xiǎng chī wǎnfàn.", "Tôi không muốn ăn tối.")]),
 ("Đề nghị với 好不好", "Lời đề nghị，好不好？", "Giống 怎麼樣, dùng để hỏi ý kiến về một lời rủ.", "好不好", [
  ("今天晚上我們去看電影，好不好？", "Jīntiān wǎnshang wǒmen qù kàn diànyǐng, hǎo bù hǎo?", "Tối nay chúng ta đi xem phim, được không?"),
  ("好啊！", "Hǎo a!", "Được đó!")]),
 ("一起 + Động từ", "Chủ ngữ + 一起 + V", "Cùng nhau làm việc gì. Có thể dùng 和 + người + 一起 + V.", "一起", [
  ("晚上要不要一起吃晚飯？", "Wǎnshang yào bú yào yìqǐ chī wǎnfàn?", "Tối nay ăn tối cùng nhau nhé?"),
  ("我和朋友一起去。", "Wǒ hé péngyǒu yìqǐ qù.", "Tôi đi cùng bạn.")]),
 ("可以 + Động từ (có thể)", "Chủ ngữ + 可以 + V", "Diễn tả khả năng hoặc lợi ích có thể đạt được.", "可以", [
  ("看電影可以學中文。", "Kàn diànyǐng kěyǐ xué Zhōngwén.", "Xem phim có thể học tiếng Trung."),
  ("我們去吃越南菜。", "Wǒmen qù chī Yuènán cài.", "Chúng ta đi ăn món Việt.")]),
],
7: [
 ("Lượng từ 杯, 個, 塊", "(這/那/哪) + Số + Lượng từ + Danh từ", "杯: ly, cốc; 個: cái; 塊: đồng (tiền), miếng (bánh).", "杯", [
  ("一杯熱咖啡，兩個包子。", "Yì bēi rè kāfēi, liǎng ge bāozi.", "Một ly cà phê nóng, hai cái bánh bao."),
  ("這兩杯咖啡一共多少錢？", "Zhè liǎng bēi kāfēi yígòng duōshǎo qián?", "Hai ly cà phê này tổng cộng bao nhiêu tiền?"),
  ("哪一杯咖啡？", "Nǎ yì bēi kāfēi?", "Ly cà phê nào?")]),
 ("幫 + người + Động từ", "Chủ ngữ + (不) + 幫 + Người + V + O", "Làm việc gì đó giúp ai. Phủ định đặt 不 trước 幫, không đặt trước động từ sau.", "幫", [
  ("包子請幫我微波。", "Bāozi qǐng bāng wǒ wéibō.", "Làm ơn hâm nóng bánh bao giúp tôi."),
  ("請幫我照相。", "Qǐng bāng wǒ zhàoxiàng.", "Làm ơn chụp ảnh giúp tôi."),
  ("他不幫我微波包子。", "Tā bù bāng wǒ wéibō bāozi.", "Anh ấy không hâm bánh bao giúp tôi.")]),
 ("Hỏi giá", "一共多少錢？ ／ Số + 塊", "多少 hỏi số lượng bất kỳ (lớn hoặc nhỏ), có thể bỏ lượng từ.", "多少", [
  ("外帶，一共多少錢？", "Wàidài, yígòng duōshǎo qián?", "Mang đi, tổng cộng bao nhiêu tiền?"),
  ("咖啡八十，包子四十，一共一百二十塊。", "Kāfēi bāshí, bāozi sìshí, yígòng yìbǎi èrshí kuài.", "Cà phê 80, bánh bao 40, tổng cộng 120 đồng.")]),
 ("Lựa chọn với 還是 khi mua hàng", "A、B 還是 C？", "Câu hỏi lựa chọn hay gặp ở quán: cỡ ly, mang đi hay dùng tại chỗ.", "還是", [
  ("你要大杯、中杯還是小杯？", "Nǐ yào dà bēi, zhōng bēi háishì xiǎo bēi?", "Bạn muốn ly lớn, vừa hay nhỏ?"),
  ("請問外帶還是內用？", "Qǐngwèn wàidài háishì nèiyòng?", "Xin hỏi mang đi hay dùng tại chỗ?")]),
],
8: [
 ("的 thay cho danh từ đã nhắc", "Tính từ + 的", "Khi danh từ đã rõ, dùng \"Tính từ + 的\" để khỏi lặp lại.", "的", [
  ("為什麼要買新的？", "Wèishénme yào mǎi xīn de?", "Sao lại muốn mua cái mới?"),
  ("我要新的，不要舊的。", "Wǒ yào xīn de, bú yào jiù de.", "Tôi muốn cái mới, không muốn cái cũ."),
  ("這杯咖啡不熱，我要熱的。", "Zhè bēi kāfēi bú rè, wǒ yào rè de.", "Ly cà phê này không nóng, tôi muốn ly nóng.")]),
 ("太 + Tính từ + 了", "太 + Tính từ + 了", "Diễn tả mức độ quá mức, thường mang ý phàn nàn: \"quá ... rồi\".", "太", [
  ("我這支手機太舊了。", "Wǒ zhè zhī shǒujī tài jiù le.", "Chiếc điện thoại này của tôi cũ quá rồi."),
  ("太貴了。", "Tài guì le.", "Đắt quá.")]),
 ("多 chỉ số lẻ (hơn)", "Số tròn + 多 + Lượng từ ／ Số + Lượng từ + 多", "Với số tròn chục, trăm, nghìn, vạn: 多 đứng trước lượng từ. Với số từ 1-9: 多 đứng sau lượng từ.", "多", [
  ("一支要一萬五千多。", "Yì zhī yào yí wàn wǔ qiān duō.", "Một chiếc hơn 15.000 đồng."),
  ("二十多個人", "èrshí duō ge rén", "hơn hai mươi người"),
  ("五塊多", "wǔ kuài duō", "hơn năm đồng")]),
 ("能 chỉ khả năng", "Chủ ngữ + (不) + 能 + V", "能 nói về khả năng, điều kiện có thể làm được.", "能", [
  ("能照相也能上網。", "Néng zhàoxiàng yě néng shàngwǎng.", "Có thể chụp ảnh và cũng có thể lên mạng."),
  ("我的手機不能上網。", "Wǒ de shǒujī bù néng shàngwǎng.", "Điện thoại của tôi không lên mạng được."),
  ("你的手機能不能照相？", "Nǐ de shǒujī néng bù néng zhàoxiàng?", "Điện thoại của bạn có chụp ảnh được không?")]),
 ("Lượng từ 支, 種", "這/那/哪 + (Số) + 支/種 + Danh từ", "支: chiếc (điện thoại, bút); 種: loại.", "種", [
  ("你想買哪種手機？", "Nǐ xiǎng mǎi nǎ zhǒng shǒujī?", "Bạn muốn mua loại điện thoại nào?"),
  ("那種手機很好，我哥哥有一支。", "Nà zhǒng shǒujī hěn hǎo, wǒ gēge yǒu yì zhī.", "Loại điện thoại đó rất tốt, anh tôi có một chiếc.")]),
],
9: [
 ("真 + Tính từ", "Chủ ngữ + 真 + Tính từ", "Cảm thán: \"thật là ...\". Sau 真 không thêm 很.", "真", [
  ("牛肉麵真好吃。", "Niúròu miàn zhēn hǎochī.", "Mì bò thật là ngon."),
  ("你們學校真遠！", "Nǐmen xuéxiào zhēn yuǎn!", "Trường các bạn thật là xa!")]),
 ("最 (nhất)", "Chủ ngữ + 最 + Tính từ / Động từ tâm lý", "So sánh bậc nhất.", "最", [
  ("你最喜歡吃什麼？", "Nǐ zuì xǐhuān chī shénme?", "Bạn thích ăn gì nhất?"),
  ("從早上七點到中午十二點，最便宜。", "Cóng zǎoshang qī diǎn dào zhōngwǔ shí'èr diǎn, zuì piányí.", "Từ 7 giờ sáng đến 12 giờ trưa là rẻ nhất.")]),
 ("這麼 + Tính từ", "這麼 + Tính từ", "\"như thế này, đến vậy\", nhấn mạnh mức độ.", "這麼", [
  ("這麼好吃，我很想吃。", "Zhème hǎochī, wǒ hěn xiǎng chī.", "Ngon như vậy, tôi rất muốn ăn.")]),
 ("一定要 + Động từ", "Chủ ngữ + 一定要 + V", "\"nhất định phải\" làm gì.", "一定", [
  ("一定要點大碗的。", "Yídìng yào diǎn dà wǎn de.", "Nhất định phải gọi tô lớn."),
  ("下次你一定要來。", "Xià cì nǐ yídìng yào lái.", "Lần sau bạn nhất định phải đến nhé.")]),
 ("家 làm lượng từ", "一 + 家 + cửa hàng / nhà hàng", "家 là lượng từ cho tiệm, quán, công ty.", "家", [
  ("我知道一家有名的牛肉麵店。", "Wǒ zhīdào yì jiā yǒumíng de niúròu miàn diàn.", "Tôi biết một tiệm mì bò nổi tiếng.")]),
 ("有一點 + Tính từ", "Chủ ngữ + 有一點 + Tính từ (ý tiêu cực)", "\"hơi ...\", thường dùng với tính từ mang nghĩa không tốt.", "有一點", [
  ("這碗牛肉麵有一點辣。", "Zhè wǎn niúròu miàn yǒu yìdiǎn là.", "Tô mì bò này hơi cay."),
  ("那支手機有一點貴。", "Nà zhī shǒujī yǒu yìdiǎn guì.", "Chiếc điện thoại đó hơi đắt.")]),
],
10: [
 ("Bổ ngữ trạng thái với 得", "Chủ ngữ + V + O + V + 得 + (很) Tính từ", "Đánh giá cách làm một việc. Có tân ngữ thì phải lặp lại động từ.", "得", [
  ("你做飯做得怎麼樣？", "Nǐ zuòfàn zuò de zěnmeyàng?", "Bạn nấu ăn thế nào?"),
  ("他學中文學得不錯。", "Tā xué Zhōngwén xué de búcuò.", "Anh ấy học tiếng Trung khá tốt."),
  ("我做得不好。", "Wǒ zuò de bù hǎo.", "Tôi nấu không giỏi.")]),
 ("得 với tân ngữ đưa lên đầu", "Tân ngữ，Chủ ngữ + V + 得 + Tính từ", "Đưa tân ngữ lên đầu câu thì không cần lặp động từ.", "得", [
  ("中文，你說得很好。", "Zhōngwén, nǐ shuō de hěn hǎo.", "Tiếng Trung bạn nói rất giỏi."),
  ("我的甜點也做得不錯。", "Wǒ de tiándiǎn yě zuò de búcuò.", "Món tráng miệng của tôi cũng làm khá ngon.")]),
 ("會 (biết làm)", "Chủ ngữ + (不) + 會 + V", "Kỹ năng học mà có được: biết nấu ăn, biết bơi, biết nói tiếng Trung.", "會", [
  ("妳會做飯嗎？", "Nǐ huì zuòfàn ma?", "Bạn biết nấu ăn không?"),
  ("會。", "Huì.", "Biết."),
  ("我媽媽不會做甜點。", "Wǒ māma bú huì zuò tiándiǎn.", "Mẹ tôi không biết làm đồ ngọt.")]),
 ("到 + nơi chốn + 來/去", "Chủ ngữ + 到 + Nơi chốn + 來 / 去", "Chỉ điểm đến của chuyển động. 來: về phía người nói; 去: rời xa người nói.", "到", [
  ("這個週末，你到我家來。", "Zhège zhōumò, nǐ dào wǒ jiā lái.", "Cuối tuần này bạn đến nhà tôi nhé."),
  ("他們不到那家餐廳去。", "Tāmen bú dào nà jiā cāntīng qù.", "Họ không đến nhà hàng đó.")]),
 ("可是 ／ 所以", "Mệnh đề 1，可是 / 所以 + Mệnh đề 2", "可是: nhưng (chuyển ý); 所以: cho nên (kết quả).", "所以", [
  ("那家餐廳的菜很好吃，可是有一點辣。", "Nà jiā cāntīng de cài hěn hǎochī, kěshì yǒu yìdiǎn là.", "Món ăn nhà hàng đó rất ngon, nhưng hơi cay."),
  ("我也怕辣，所以我喜歡自己做飯。", "Wǒ yě pà là, suǒyǐ wǒ xǐhuān zìjǐ zuòfàn.", "Tôi cũng sợ cay, nên tôi thích tự nấu ăn.")]),
],
11: [
 ("在 chỉ vị trí", "Người / Vật + 在 + Nơi chốn", "Nói ai, cái gì đang ở đâu. Hỏi: ... 在哪裡？", "在", [
  ("他們學校在哪裡？", "Tāmen xuéxiào zài nǎlǐ?", "Trường của họ ở đâu?"),
  ("他們學校在花蓮的山上。", "Tāmen xuéxiào zài Huālián de shānshàng.", "Trường họ ở trên núi Hoa Liên."),
  ("餐廳在宿舍的一樓。", "Cāntīng zài sùshè de yī lóu.", "Nhà ăn ở tầng một ký túc xá.")]),
 ("Phương vị từ", "Danh từ + (的) + 前面 / 後面 / 上面 / 裡面 / 外面 / 旁邊 / 附近", "Danh từ chỉ đồ vật (房子, 學校) cần thêm phương vị từ mới thành nơi chốn. Tên địa danh (臺灣, 花蓮) thì không cần.", "附近", [
  ("學校附近的咖啡店", "xuéxiào fùjìn de kāfēi diàn", "quán cà phê gần trường"),
  ("他在房子裡面。", "Tā zài fángzi lǐmiàn.", "Anh ấy ở trong nhà."),
  ("游泳池在圖書館的後面。", "Yóuyǒngchí zài túshūguǎn de hòumiàn.", "Bể bơi ở phía sau thư viện.")]),
 ("Lặp động từ: AA ／ A一A", "V + V ／ V + 一 + V", "Làm thử, làm một chút, giọng nhẹ nhàng. Chỉ lặp động từ, không lặp tân ngữ.", "看看", [
  ("我想去看看。", "Wǒ xiǎng qù kànkan.", "Tôi muốn đi xem thử."),
  ("我想（一）想。", "Wǒ xiǎng (yi) xiǎng.", "Để tôi nghĩ một chút."),
  ("請教教我。", "Qǐng jiāojiao wǒ.", "Xin hãy dạy tôi với.")]),
 ("聽說 (nghe nói)", "聽說 + Mệnh đề", "Thuật lại thông tin nghe từ người khác.", "聽說", [
  ("聽說怡君的學校很漂亮。", "Tīngshuō Yíjūn de xuéxiào hěn piàoliang.", "Nghe nói trường của Di Quân rất đẹp.")]),
],
12: [
 ("Nơi chốn + 有 + Danh từ", "Nơi chốn + 有 / 沒有 + Danh từ", "Câu tồn tại: ở đâu có cái gì.", "有", [
  ("圖書館後面有游泳池。", "Túshūguǎn hòumiàn yǒu yóuyǒngchí.", "Phía sau thư viện có bể bơi."),
  ("學校裡面沒有商店。", "Xuéxiào lǐmiàn méiyǒu shāngdiàn.", "Trong trường không có cửa hàng."),
  ("學校裡面有沒有餐廳？", "Xuéxiào lǐmiàn yǒu méiyǒu cāntīng?", "Trong trường có nhà ăn không?")]),
 ("在 + nơi chốn + Động từ", "Chủ ngữ + (不) + 在 + Nơi chốn + V", "Nơi diễn ra hành động đứng trước động từ (khác tiếng Việt).", "在", [
  ("這裡的學生在哪裡買東西？", "Zhèlǐ de xuéshēng zài nǎlǐ mǎi dōngxi?", "Sinh viên ở đây mua đồ ở đâu?"),
  ("我爸爸在家做飯。", "Wǒ bàba zài jiā zuòfàn.", "Bố tôi nấu cơm ở nhà."),
  ("他們今天不在家吃晚飯。", "Tāmen jīntiān bú zài jiā chī wǎnfàn.", "Hôm nay họ không ăn tối ở nhà.")]),
 ("不是 phủ nhận một ý", "不是 + (很) + Tính từ / Cụm động từ", "Phủ nhận nhẹ nhàng một nhận định, thường kèm câu đính chính.", "不是", [
  ("不是很近，有一點不方便。", "Bú shì hěn jìn, yǒu yìdiǎn bù fāngbiàn.", "Không gần lắm, hơi bất tiện."),
  ("餐廳不是在學校裡面。", "Cāntīng bú shì zài xuéxiào lǐmiàn.", "Nhà ăn không phải ở trong trường.")]),
 ("Lượng từ 棟", "這/那 + 棟 + 大樓", "棟: tòa (nhà).", "棟", [
  ("前面這棟大樓很漂亮。", "Qiánmiàn zhè dòng dàlóu hěn piàoliang.", "Tòa nhà phía trước này rất đẹp."),
  ("旁邊的那棟大樓是教室。", "Pángbiān de nà dòng dàlóu shì jiàoshì.", "Tòa nhà bên cạnh là phòng học.")]),
],
13: [
 ("Nói giờ", "Số + 點 + Số + 分", "點 là giờ, 分 là phút. 2 giờ đọc là 兩點.", "點", [
  ("九點二十分", "jiǔ diǎn èrshí fēn", "9 giờ 20 phút"),
  ("中午十二點", "zhōngwǔ shí'èr diǎn", "12 giờ trưa"),
  ("後天晚上七點怎麼樣？", "Hòutiān wǎnshang qī diǎn zěnmeyàng?", "7 giờ tối ngày kia được không?")]),
 ("Thời gian + Nơi chốn + Sự việc", "Chủ ngữ + Thời gian + 在 + Nơi chốn + V", "Trật tự cố định: thời gian trước, nơi chốn sau, cuối cùng là hành động.", "在", [
  ("我和朋友九點二十分在大安KTV見面。", "Wǒ hé péngyǒu jiǔ diǎn èrshí fēn zài Dà'ān KTV jiànmiàn.", "Tôi và bạn gặp nhau lúc 9 giờ 20 ở KTV Đại An."),
  ("我們這個週末去圖書館看書。", "Wǒmen zhège zhōumò qù túshūguǎn kàn shū.", "Cuối tuần này chúng tôi đến thư viện đọc sách.")]),
 ("從 … 到 …", "從 + A + 到 + B", "Từ A đến B, dùng cho thời gian hoặc nơi chốn.", "從", [
  ("從早上七點到中午十二點，最便宜。", "Cóng zǎoshang qī diǎn dào zhōngwǔ shí'èr diǎn, zuì piányí.", "Từ 7 giờ sáng đến 12 giờ trưa là rẻ nhất."),
  ("從我家到那個游泳池有一點遠。", "Cóng wǒ jiā dào nàge yóuyǒngchí yǒu yìdiǎn yuǎn.", "Từ nhà tôi đến bể bơi đó hơi xa.")]),
 ("得 (děi): phải", "Chủ ngữ + 得 + V", "Đọc là děi, nghĩa là \"phải\" (bắt buộc).", "得", [
  ("我想去，可是我得去銀行。", "Wǒ xiǎng qù, kěshì wǒ děi qù yínháng.", "Tôi muốn đi, nhưng tôi phải đến ngân hàng."),
  ("我得問問老師。", "Wǒ děi wènwen lǎoshī.", "Tôi phải hỏi thầy đã.")]),
 ("什麼時候 (khi nào)", "Chủ ngữ + 什麼時候 + V？", "Hỏi thời điểm.", "什麼時候", [
  ("什麼時候有空一起吃飯？", "Shénme shíhou yǒu kòng yìqǐ chīfàn?", "Khi nào rảnh cùng đi ăn?"),
  ("後天我有空，你呢？", "Hòutiān wǒ yǒu kòng, nǐ ne?", "Ngày kia tôi rảnh, còn bạn?")]),
],
14: [
 ("在 + Động từ (đang)", "Chủ ngữ + 在 + V", "Hành động đang diễn ra. Phủ định: 不是在 + V.", "在", [
  ("如玉，妳在吃飯啊？", "Rúyù, nǐ zài chīfàn a?", "Như Ngọc, bạn đang ăn cơm à?"),
  ("李老師在上課。", "Lǐ lǎoshī zài shàngkè.", "Thầy Lý đang dạy học."),
  ("他不是在看書，他在看籃球比賽。", "Tā bú shì zài kàn shū, tā zài kàn lánqiú bǐsài.", "Anh ấy không phải đang đọc sách, anh ấy đang xem bóng rổ.")]),
 ("每 + Lượng từ + Danh từ + 都", "每 + (LT) + Danh từ + 都 + V", "\"mỗi ... đều\". 每 thường đi cùng 都. 每天 không cần lượng từ.", "每", [
  ("我每天晚上都上書法課。", "Wǒ měitiān wǎnshang dōu shàng shūfǎ kè.", "Tối nào tôi cũng học thư pháp."),
  ("每個人都會做甜點。", "Měi ge rén dōu huì zuò tiándiǎn.", "Ai cũng biết làm đồ ngọt.")]),
 ("可以 (được phép)", "Chủ ngữ + 可以 + V + 嗎？", "Xin phép hoặc cho phép làm việc gì. Không được: 不可以.", "可以", [
  ("我有空可以去看看嗎？", "Wǒ yǒu kòng kěyǐ qù kànkan ma?", "Khi rảnh tôi có thể đến xem không?"),
  ("你不可以在圖書館裡面吃東西。", "Nǐ bù kěyǐ zài túshūguǎn lǐmiàn chī dōngxi.", "Bạn không được ăn trong thư viện.")]),
 ("剛 + Động từ (vừa mới)", "Chủ ngữ + 剛 + V", "Việc vừa xảy ra cách đây không lâu.", "剛", [
  ("我剛下課。", "Wǒ gāng xiàkè.", "Tôi vừa tan học."),
  ("剛開始學，字寫得不好。", "Gāng kāishǐ xué, zì xiě de bù hǎo.", "Mới bắt đầu học, chữ viết chưa đẹp.")]),
 ("Giờ rưỡi: 點半", "Số + 點半", "半 nghĩa là rưỡi (30 phút).", "半", [
  ("下午四點半學校有籃球比賽。", "Xiàwǔ sì diǎn bàn xuéxiào yǒu lánqiú bǐsài.", "4 giờ rưỡi chiều trường có trận bóng rổ."),
  ("比賽幾點結束？", "Bǐsài jǐ diǎn jiéshù?", "Trận đấu mấy giờ kết thúc?"),
  ("六點半。", "Liù diǎn bàn.", "6 giờ rưỡi.")]),
],
}

DIAL_1 = [
 ("明華", "Minh Hoa", "請問你是陳月美小姐嗎？", "Qǐngwèn nǐ shì Chén Yuèměi xiǎojiě ma?", "Xin hỏi bạn có phải là cô Trần Nguyệt Mỹ không?"),
 ("月美", "Nguyệt Mỹ", "是的。謝謝你來接我們。", "Shì de. Xièxie nǐ lái jiē wǒmen.", "Vâng. Cảm ơn bạn đã đến đón chúng tôi."),
 ("明華", "Minh Hoa", "不客氣。我是李明華。", "Bú kèqi. Wǒ shì Lǐ Mínghuá.", "Không có gì. Tôi là Lý Minh Hoa."),
 ("月美", "Nguyệt Mỹ", "這是王先生。", "Zhè shì Wáng xiānshēng.", "Đây là ông Vương."),
 ("開文", "Khai Văn", "你好。我姓王，叫開文。", "Nǐ hǎo. Wǒ xìng Wáng, jiào Kāiwén.", "Xin chào. Tôi họ Vương, tên là Khai Văn."),
 ("明華", "Minh Hoa", "你們好。歡迎你們來臺灣。", "Nǐmen hǎo. Huānyíng nǐmen lái Táiwān.", "Chào các bạn. Chào mừng các bạn đến Đài Loan."),
]
DIAL_2 = [
 ("明華", "Minh Hoa", "請喝茶。", "Qǐng hē chá.", "Mời uống trà."),
 ("開文", "Khai Văn", "謝謝。很好喝。請問這是什麼茶？", "Xièxie. Hěn hǎohē. Qǐngwèn zhè shì shénme chá?", "Cảm ơn. Ngon lắm. Xin hỏi đây là trà gì vậy?"),
 ("明華", "Minh Hoa", "這是烏龍茶。臺灣人喜歡喝茶。開文，你們日本人呢？", "Zhè shì wūlóngchá. Táiwān rén xǐhuān hē chá. Kāiwén, nǐmen Rìběn rén ne?", "Đây là trà Ô Long. Người Đài Loan thích uống trà. Khai Văn, người Nhật các bạn thì sao?"),
 ("月美", "Nguyệt Mỹ", "他不是日本人。", "Tā bú shì Rìběn rén.", "Anh ấy không phải người Nhật."),
 ("明華", "Minh Hoa", "對不起，你是哪國人？", "Duìbùqǐ, nǐ shì nǎ guó rén?", "Xin lỗi, bạn là người nước nào?"),
 ("開文", "Khai Văn", "我是美國人。", "Wǒ shì Měiguó rén.", "Tôi là người Mỹ."),
 ("明華", "Minh Hoa", "開文，你要不要喝咖啡？", "Kāiwén, nǐ yào bú yào hē kāfēi?", "Khai Văn, bạn có muốn uống cà phê không?"),
 ("開文", "Khai Văn", "謝謝！我不喝咖啡，我喜歡喝茶。", "Xièxie! Wǒ bù hē kāfēi, wǒ xǐhuān hē chá.", "Cảm ơn! Tôi không uống cà phê, tôi thích uống trà."),
]
