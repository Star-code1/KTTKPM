const express = require('express');
const app = express();

const PORT = 3001;

// Giả lập hàm gửi email (chậm)
function sendEmail(email) {
    return new Promise((resolve, reject) => {
        console.log('📧 Bắt đầu gửi email...');

        setTimeout(() => {
            console.log(`📨 Gửi email thành công cho ${email}`);
            resolve();
        }, 5000); // 5 giây
    });
}

app.post('/order', async (req, res) => {
    const email = req.query.email;

    console.log('📝 Tạo đơn hàng...');

    // ❌ PHẢI ĐỢI gửi email
    await sendEmail(email);

    console.log('✅ Hoàn tất xử lý đơn');

    res.send('🎉 Đặt hàng thành công');
});

app.listen(PORT, () => {
    console.log(`🚀 Server KHÔNG MQ chạy tại http://localhost:${PORT}`);
});
