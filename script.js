import { initializeApp }
from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    updateDoc,
    query,
    orderBy
}
from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB5iJl0qFCoLDTzmqEE4rhzIML1p1v1wlI",
    authDomain: "studentrecordapp-d73a7.firebaseapp.com",
    projectId: "studentrecordapp-d73a7",
    storageBucket: "studentrecordapp-d73a7.firebasestorage.app",
    messagingSenderId: "612464537606",
    appId: "1:612464537606:web:302a1841259a9a2f5d5387"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let editId = null;

document.getElementById("addBtn").addEventListener("click", async () => {

    const name = document.getElementById("studentName").value.trim();
    const rollNo = document.getElementById("rollNo").value.trim();
    const studentClass = document.getElementById("studentClass").value.trim();

    if (!name || !rollNo || !studentClass) {
        alert("Please fill all fields");
        return;
    }

    if (editId) {

        await updateDoc(doc(db, "students", editId), {
            name: name,
            rollNo: Number(rollNo),
            class: studentClass
        });

        alert("Student Updated Successfully");

        editId = null;
        document.getElementById("addBtn").innerHTML = "➕ Add Student";

    } else {

        await addDoc(collection(db, "students"), {
            name: name,
            rollNo: Number(rollNo),
            class: studentClass
        });

        alert("Student Added Successfully");
    }

    document.getElementById("studentName").value = "";
    document.getElementById("rollNo").value = "";
    document.getElementById("studentClass").value = "";

    loadStudents();
});

async function loadStudents() {

    const studentList = document.getElementById("studentList");
    studentList.innerHTML = "";

    const q = query(
        collection(db, "students"),
        orderBy("rollNo", "asc")
    );

    const snapshot = await getDocs(q);

    document.getElementById("totalStudents").innerHTML =
        "Total Students: " + snapshot.size;

    snapshot.forEach((studentDoc) => {

        const data = studentDoc.data();

        studentList.innerHTML += `
        <div class="student-card">

            <h3>${data.name}</h3>

            <p><strong>Roll No:</strong> ${data.rollNo}</p>

            <p><strong>Class:</strong> ${data.class}</p>

            <button
            class="editBtn"
            onclick="editStudent(
                '${studentDoc.id}',
                '${data.name}',
                '${data.rollNo}',
                '${data.class}'
            )">
            ✏ Edit
            </button>

            <button
            class="deleteBtn"
            onclick="deleteStudent('${studentDoc.id}')">
            🗑 Delete
            </button>

        </div>
        `;
    });
}

window.editStudent = function (id, name, rollNo, studentClass) {

    document.getElementById("studentName").value = name;
    document.getElementById("rollNo").value = rollNo;
    document.getElementById("studentClass").value = studentClass;

    editId = id;

    document.getElementById("addBtn").innerHTML =
        "✏ Update Student";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
};

window.deleteStudent = async function (id) {

    if (confirm("Delete this student?")) {

        await deleteDoc(doc(db, "students", id));

        alert("Student Deleted");

        loadStudents();
    }
};

document.getElementById("searchInput")
.addEventListener("keyup", () => {

    const value =
        document.getElementById("searchInput")
        .value
        .toLowerCase();

    const cards =
        document.querySelectorAll(".student-card");

    cards.forEach(card => {

        if (
            card.innerText.toLowerCase().includes(value)
        ) {
            card.style.display = "block";
        }
        else {
            card.style.display = "none";
        }
    });
});

document.getElementById("exportBtn")
.addEventListener("click", async () => {

    const q = query(
        collection(db, "students"),
        orderBy("rollNo", "asc")
    );

    const snapshot = await getDocs(q);

    let csv = "Name,Roll Number,Class\n";

    snapshot.forEach((studentDoc) => {

        const data = studentDoc.data();

        csv += `${data.name},${data.rollNo},${data.class}\n`;
    });

    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "students.csv";
    a.click();
});

document.getElementById("darkBtn")
.addEventListener("click", () => {

    document.body.classList.toggle("dark");
});

loadStudents();