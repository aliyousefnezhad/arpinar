let currentStudentId = null;
  let currentSessionIndex = null;

  function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => notification.classList.remove('show'), 3000);
  }

  // ذخیره هنرجو با API
  async function saveStudent() {
    const editId = document.getElementById('editModeId').value;
    const nationalId = editId || document.getElementById('nationalId').value.trim();

    const fields = ['name','family','fatherName','motherName','phone','address','field','instructor'];
    const data = {};
    for (let f of fields) data[f] = document.getElementById(f).value.trim();
    data.nationalId = nationalId;
    data.courseType = document.getElementById('courseType').value;
    data.sessionCount = parseInt(document.getElementById('sessionCount').value);

    if (!data.name || !data.family || !data.fatherName || !data.motherName || 
        !data.phone || !data.nationalId || data.nationalId.length !== 10 || 
        !data.field || !data.instructor) {
      showNotification('لطفاً تمام فیلدهای ضروری را پر کنید.', 'error');
      return;
    }

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'خطا در ذخیره');

      showNotification(editId ? 'اطلاعات هنرجو با موفقیت به‌روز شد.' : 'هنرجوی جدید با موفقیت ثبت شد.', 'success');
      resetForm();
      document.getElementById('searchId').value = nationalId;
      searchStudent();
    } catch (err) {
      showNotification('❌ ' + err.message, 'error');
    }
  }

  function resetForm() {
    document.getElementById('formTitle').textContent = 'ثبت‌نام هنرجوی جدید';
    document.getElementById('editModeId').value = '';
    document.getElementById('nationalId').readOnly = false;
    document.getElementById('cancelBtn').style.display = 'none';
    ['name','family','fatherName','motherName','phone','address','nationalId','field','instructor'].forEach(id => {
      document.getElementById(id).value = '';
    });
    document.getElementById('courseType').value = 'مقدماتی';
    document.getElementById('sessionCount').value = '10';
  }

  function cancelEdit() {
    resetForm();
    showNotification('ویرایش لغو شد.', 'info');
  }

  // جستجو از طریق API
  async function searchStudent() {
    const id = document.getElementById('searchId').value.trim();
    if (!id || id.length !== 10) {
      showNotification('کد ملی باید 10 رقمی باشد.', 'error');
      document.getElementById('result').style.display = 'none';
      return;
    }

    try {
      const response = await fetch(`/api/students/${id}`);
      if (response.status === 404) {
        showNotification('هنرجویی با این کد ملی یافت نشد.', 'error');
        document.getElementById('result').style.display = 'none';
        return;
      }
      if (!response.ok) throw new Error('خطا در دریافت داده');

      const student = await response.json();
      currentStudentId = id;

      const attendance = student.attendance;
      const presentCount = attendance.filter(s => s?.attended === true).length;
      const absentCount = attendance.filter(s => s?.attended === false).length;
      const remainingCount = attendance.length - presentCount - absentCount;

      document.getElementById('result').innerHTML = `
        <h3><i class="ti ti-user"></i> اطلاعات هنرجو</h3>
        <div class="student-info">
          <div class="info-item">
            <div class="info-label">نام و نام خانوادگی:</div>
            <div class="info-value">${student.name} ${student.family}</div>
          </div>
          <div class="info-item">
            <div class="info-label">نام پدر:</div>
            <div class="info-value">${student.fatherName}</div>
          </div>
          <div class="info-item">
            <div class="info-label">نام مادر:</div>
            <div class="info-value">${student.motherName}</div>
          </div>
          <div class="info-item">
            <div class="info-label">تلفن:</div>
            <div class="info-value">${student.phone}</div>
          </div>
          <div class="info-item">
            <div class="info-label">آدرس:</div>
            <div class="info-value">${student.address || '—'}</div>
          </div>
          <div class="info-item">
            <div class="info-label">کد ملی:</div>
            <div class="info-value">${student.nationalId}</div>
          </div>
          <div class="info-item">
            <div class="info-label">رشته:</div>
            <div class="info-value">${student.field}</div>
          </div>
          <div class="info-item">
            <div class="info-label">استاد:</div>
            <div class="info-value">${student.instructor}</div>
          </div>
          <div class="info-item">
            <div class="info-label">نوع دوره:</div>
            <div class="info-value">${student.courseType}</div>
          </div>
          <div class="info-item">
            <div class="info-label">تعداد جلسات:</div>
            <div class="info-value">${student.sessionCount} جلسه</div>
          </div>
        </div>

        <div class="stats">
          <div class="stat-card stat-present">
            <div>حاضر</div>
            <div>${presentCount}</div>
          </div>
          <div class="stat-card stat-absent">
            <div>غایب</div>
            <div>${absentCount}</div>
          </div>
          <div class="stat-card stat-remaining">
            <div>ثبت نشده</div>
            <div>${remainingCount}</div>
          </div>
        </div>

        <h4><i class="ti ti-calendar-event"></i> وضعیت جلسات:</h4>
        <div id="sessions-buttons" class="sessions"></div>

        <div class="btn-group">
          <button class="btn btn-success" onclick="printStudent()">
            <i class="ti ti-printer"></i> چاپ فرم A4
          </button>
          <button class="btn btn-warning" onclick="editStudent('${student.nationalId}')">
            <i class="ti ti-edit"></i> ویرایش اطلاعات
          </button>
          <button class="btn btn-danger" onclick="deleteStudent('${student.nationalId}')">
            <i class="ti ti-trash"></i> حذف هنرجو
          </button>
        </div>
      `;

      const sb = document.getElementById('sessions-buttons');
      sb.innerHTML = '';
      student.attendance.forEach((s, i) => {
        const b = document.createElement('div');
        b.className = 'session-btn';
        b.textContent = i + 1;
        if (s?.attended === true) b.classList.add('present');
        else if (s?.attended === false) b.classList.add('absent');
        else b.classList.add('empty');
        b.onclick = () => openSessionModal(i);
        sb.appendChild(b);
      });

      document.getElementById('result').style.display = 'block';
    } catch (err) {
      showNotification('❌ ' + err.message, 'error');
    }
  }

  function editStudent(id) {
    showNotification('ویرایش از طریق جستجو امکان‌پذیر نیست. لطفاً از فرم ثبت‌نام استفاده کنید.', 'info');
  }

  async function deleteStudent(id) {
    if (confirm('آیا از حذف این هنرجو مطمئن هستید؟')) {
      try {
        const response = await fetch(`/api/students/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('خطا در حذف');
        document.getElementById('result').style.display = 'none';
        document.getElementById('searchId').value = '';
        showNotification('هنرجو با موفقیت حذف شد.', 'success');
      } catch (err) {
        showNotification('❌ ' + err.message, 'error');
      }
    }
  }

  function printStudent() {
    const resultDiv = document.getElementById('result');
    if (!resultDiv.style.display || resultDiv.style.display === 'none') return;

    const fieldsContainer = document.getElementById('printFields');
    fieldsContainer.innerHTML = '';

    const infoItems = resultDiv.querySelectorAll('.info-item');
    infoItems.forEach(item => {
      const label = item.querySelector('.info-label').textContent.replace(':', '').trim();
      const value = item.querySelector('.info-value').textContent.trim();
      const div = document.createElement('div');
      div.className = 'print-field';
      div.innerHTML = `<span class="print-label">${label}:</span><span class="print-value">${value}</span>`;
      fieldsContainer.appendChild(div);
    });

    const sessionsDiv = document.getElementById('printSessions');
    sessionsDiv.innerHTML = '';
    const sessionBtns = resultDiv.querySelectorAll('.session-btn');
    sessionBtns.forEach((btn, i) => {
      const span = document.createElement('span');
      span.className = 'print-session';
      let text = `جلسه ${i + 1}`;
      span.textContent = text;
      if (btn.classList.contains('present')) span.classList.add('present');
      else if (btn.classList.contains('absent')) span.classList.add('absent');
      else span.classList.add('empty');
      sessionsDiv.appendChild(span);
    });

    window.print();
  }

  function openSessionModal(idx) {
    currentSessionIndex = idx;
    document.getElementById('modal-session-num').textContent = idx + 1;
    const btn = document.querySelector(`#sessions-buttons .session-btn:nth-child(${idx + 1})`);
    document.getElementById('modal-status').value = btn.classList.contains('absent') ? 'absent' : 'present';
    document.getElementById('modal-date').value = '';
    document.getElementById('sessionModal').style.display = 'block';
  }

  function closeModal() {
    document.getElementById('sessionModal').style.display = 'none';
  }

  async function saveSession() {
    const status = document.getElementById('modal-status').value === 'present';
    const date = document.getElementById('modal-date').value.trim();
    if (!date) { 
      showNotification('لطفاً تاریخ جلسه را وارد کنید.', 'error'); 
      return; 
    }

    try {
      const response = await fetch('/api/sessions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nationalId: currentStudentId,
          sessionIndex: currentSessionIndex,
          attended: status,
          sessionDate: date
        })
      });
      if (!response.ok) throw new Error('خطا در ذخیره جلسه');
      closeModal();
      searchStudent();
      showNotification('وضعیت جلسه با موفقیت ثبت شد.', 'success');
    } catch (err) {
      showNotification('❌ ' + err.message, 'error');
    }
  }

  window.onclick = e => {
    if (e.target.id === 'sessionModal') closeModal();
  };