// டேட்டாபேஸ் துவக்கம்
if (!localStorage.getItem('sheetDataKey')) {
    localStorage.setItem('sheetDataKey', JSON.stringify([]));
}

// இன்றைய தேதியைத் தானாகப் படிவத்தில் நிரப்புதல்
document.getElementById('startDate').value = new Date().toISOString().split('T')[0];

// பக்கங்களை மாற்றும் செயல்பாடு
function showPage(pageNumber) {
    // பட்டன் கலர்களை மாற்றுதல்
    document.getElementById('btn1').style.backgroundColor = '#ffffff'; document.getElementById('btn1').style.color = '#333'; document.getElementById('btn1').style.border = '1px solid #ccc';
    document.getElementById('btn2').style.backgroundColor = '#ffffff'; document.getElementById('btn2').style.color = '#333'; document.getElementById('btn2').style.border = '1px solid #ccc';
    document.getElementById('btn3').style.backgroundColor = '#ffffff'; document.getElementById('btn3').style.color = '#333'; document.getElementById('btn3').style.border = '1px solid #ccc';

    // அனைத்து பிரிவுகளையும் மறைத்தல்
    document.getElementById('page1').style.display = 'none';
    document.getElementById('page2').style.display = 'none';
    document.getElementById('page3').style.display = 'none';

    // தேர்வு செய்யப்பட்ட பக்கத்தைக் காண்பித்தல்
    if (pageNumber === 1) {
        document.getElementById('btn1').style.backgroundColor = '#3498db';
        document.getElementById('btn1').style.color = 'white';
        document.getElementById('btn1').style.border = 'none';
        document.getElementById('page1').style.display = 'block';
    } else if (pageNumber === 2) {
        document.getElementById('btn2').style.backgroundColor = '#3498db';
        document.getElementById('btn2').style.color = 'white';
        document.getElementById('btn2').style.border = 'none';
        document.getElementById('page2').style.display = 'block';
    } else if (pageNumber === 3) {
        document.getElementById('btn3').style.backgroundColor = '#3498db';
        document.getElementById('btn3').style.color = 'white';
        document.getElementById('btn3').style.border = 'none';
        document.getElementById('page3').style.display = 'block';
    }

    loadData();
}

// நாட்களைக் கணக்கிடும் ஃபங்க்ஷன் (துவக்க நாளுடன் சேர்த்து)
function getDaysCount(startStr, endStr) {
    const d1 = new Date(startStr);
    const d2 = new Date(endStr);
    const timeDiff = d2 - d1;
    let days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    if (days < 0) return 0;
    return days === 0 ? 1 : days + 1;
}

// புதிய டேட்டாவைச் சேமிக்கும் செயல்பாடு
function saveData(e) {
    e.preventDefault();
    
    const list = JSON.parse(localStorage.getItem('sheetDataKey')) || [];
    
    const newRecord = {
        id: Date.now(),
        name: document.getElementById('name').value,
        phone: document.getElementById('phone').value,
        startDate: document.getElementById('startDate').value,
        sheets: parseInt(document.getElementById('sheets').value) || 0,
        rate: parseFloat(document.getElementById('rate').value) || 0,
        advance: parseFloat(document.getElementById('advance').value) || 0,
        status: 'LIVE',
        closedDate: ''
    };

    list.push(newRecord);
    localStorage.setItem('sheetDataKey', JSON.stringify(list));
    
    alert("வெற்றிகரமாகச் சேமிக்கப்பட்டது!");
    
    document.getElementById('entryForm').reset();
    document.getElementById('startDate').value = new Date().toISOString().split('T')[0];
    
    showPage(2); // நேராக Live பக்கத்திற்குச் செல்ல
}

// தகவல்களைத் திரையில் காண்பித்தல்
function loadData() {
    const list = JSON.parse(localStorage.getItem('sheetDataKey')) || [];
    const liveContainer = document.getElementById('liveListContainer');
    const historyContainer = document.getElementById('historyListContainer');
    
    liveContainer.innerHTML = '';
    historyContainer.innerHTML = '';

    const todayStr = new Date().toISOString().split('T')[0];
    let liveCount = 0;
    let totalLiveBalance = 0;

    list.forEach(item => {
        if (item.status === 'LIVE') {
            liveCount++;
            const days = getDaysCount(item.startDate, todayStr);
            const totalRent = item.sheets * item.rate * days;
            const balance = totalRent - item.advance;
            totalLiveBalance += balance;

            const card = document.createElement('div');
            card.className = 'rental-item-card';
            card.innerHTML = `
                <div class="card-row"><span class="card-label">பெயர் (போன்):</span><span class="card-value">${item.name} (${item.phone})</span></div>
                <div class="card-row"><span class="card-label">எடுத்த தேதி:</span><span class="card-value">${item.startDate}</span></div>
                <div class="card-row"><span class="card-label">சீட் விபரம்:</span><span class="card-value">${item.sheets} சீட் × ₹${item.rate}</span></div>
                <div class="card-row"><span class="card-label">நாட்கள் (இன்று வரை):</span><span class="card-value live-days">${days} நாட்கள்</span></div>
                <div class="card-row"><span class="card-label">அட்வான்ஸ்:</span><span class="card-value">₹ ${item.advance}</span></div>
                <div class="card-row"><span class="card-label">மொத்த வாடகை:</span><span class="card-value">₹ ${totalRent}</span></div>
                <div class="card-row" style="margin-top: 10px; padding-top: 5px; border-top: 1px dashed #eee;">
                    <span class="card-label" style="color: #c0392b; font-weight: bold;">இன்றைய பாக்கித் தொகை:</span>
                    <span class="card-value balance-due">₹ ${balance}</span>
                </div>
                <button class="close-btn" onclick="closeAccount(${item.id}, ${balance})">✖ கணக்கை முடி (Close)</button>
            `;
            liveContainer.appendChild(card);
        } else {
            const closedDays = getDaysCount(item.startDate, item.closedDate);
            const totalClosedRent = item.sheets * item.rate * closedDays;
            const finalPaid = totalClosedRent - item.advance;

            const card = document.createElement('div');
            card.className = 'rental-item-card';
            card.style.borderLeft = '4px solid #27ae60';
            card.innerHTML = `
                <div class="card-row"><span class="card-label">பெயர்:</span><span class="card-value">${item.name}</span></div>
                <div class="card-row"><span class="card-label">எடுத்த / கொடுத்த தேதி:</span><span class="card-value">${item.startDate} முதல் ${item.closedDate} வரை</span></div>
                <div class="card-row"><span class="card-label">மொத்த நாட்கள்:</span><span class="card-value">${closedDays} நாட்கள்</span></div>
                <div class="card-row"><span class="card-label">முன்பணம் / மொத்த வாடகை:</span><span class="card-value">₹ ${item.advance} / ₹ ${totalClosedRent}</span></div>
                <div class="card-row"><span class="card-label" style="color: #27ae60;">வாங்கப்பட்ட இறுதித் தொகை:</span><span class="card-value settled">₹ ${finalPaid} (Paid)</span></div>
                <div style="text-align: right; margin-top: 8px;"><button class="delete-btn" onclick="deleteRecord(${item.id})">நீக்கு (Delete)</button></div>
            `;
            historyContainer.appendChild(card);
        }
    });

    if (liveCount === 0) {
        liveContainer.innerHTML = '<div class="empty-text">தற்போது நேரடி வாடகையில் எந்தப் பதிவும் இல்லை.</div>';
    }
    if (historyContainer.children.length === 0) {
        historyContainer.innerHTML = '<div class="empty-text">பழைய வரலாற்றுப் பதிவுகள் ஏதுமில்லை.</div>';
    }

    document.getElementById('liveCountText').innerText = liveCount;
    document.getElementById('liveTotalText').innerText = "₹ " + totalLiveBalance;
}

// கணக்கை முடிக்கும் செயல்பாடு
function closeAccount(id, currentBalance) {
    if (confirm("இந்த வாடிக்கையாளர் பொருளைத் திருப்பித் தந்துவிட்டாரா? கணக்கை முடிக்கலாமா?")) {
        const list = JSON.parse(localStorage.getItem('sheetDataKey')) || [];
        const index = list.findIndex(item => item.id === id);
        if (index !== -1) {
            list[index].status = 'CLOSED';
            list[index].closedDate = new Date().toISOString().split('T')[0];
            localStorage.setItem('sheetDataKey', JSON.stringify(list));
            alert("கணக்கு வெற்றிகரமாக முடிக்கப்பட்டு வரலாறு பக்கத்திற்கு மாற்றப்பட்டது!");
            loadData();
        }
    }
}

// ஒரு வரலாற்றுப் பதிவை மட்டும் நீக்க
function deleteRecord(id) {
    if (confirm("இந்த வரலாற்றுப் பதிவை நிரந்தரமாக அழிக்க வேண்டுமா?")) {
        let list = JSON.parse(localStorage.getItem('sheetDataKey')) || [];
        list = list.filter(item => item.id !== id);
        localStorage.setItem('sheetDataKey', JSON.stringify(list));
        loadData();
    }
}

// அனைத்தையும் அழிக்க
function clearAll() {
    if (confirm("அனைத்துத் தரவுகளையும் மொத்தமாக அழிக்க வேண்டுமா?")) {
        localStorage.setItem('sheetDataKey', JSON.stringify([]));
        loadData();
    }
}

// ஆப் ஓபன் ஆகும்போது டேட்டாவை லோடு செய்ய
loadData();

