
const supabaseUrl = "https://unjgxddhodxirxqhxhwn.supabase.co";
const supabaseKey = "sb_publishable_k9W4LvNQ9ww9MDRdpCs6eg_Fnetq46w";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

const loginForm = document.getElementById("loginForm");
const status = document.getElementById("adminStatus");
const messagesBlock = document.getElementById("messages");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    status.textContent = "Выполняется вход...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        status.textContent = "Ошибка входа. Проверь email и пароль.";
        console.error(error);
        return;
    }

    status.textContent = "Вход выполнен!";
    loginForm.style.display = "none";
document.getElementById("logoutButton").style.display = "block";
    loadMessages();
});

async function loadMessages() {
    const { data, error } = await supabaseClient
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        messagesBlock.textContent = "Не удалось загрузить сообщения.";
        console.error(error);
        return;
    }

    messagesBlock.innerHTML = "";

    if (data.length === 0) {
        messagesBlock.textContent = "Сообщений пока нет.";
        return;
    }

    data.forEach(function(item) {
        const card = document.createElement("div");
        card.className = "project-card";

        const name = document.createElement("p");
        name.textContent = "Имя: " + item.name;

        const email = document.createElement("p");
        email.textContent = "Email: " + item.email;

        const message = document.createElement("p");
        message.textContent = "Сообщение: " + item.message;

        const editButton = document.createElement("button");
editButton.textContent = "Изменить сообщение";

editButton.addEventListener("click", async function() {
    const updatedMessage = prompt("Новое сообщение:", item.message);

    if (updatedMessage === null) return;

    const cleanMessage = updatedMessage.trim();

    if (!cleanMessage || cleanMessage.length > 2000) {
        alert("Сообщение должно содержать от 1 до 2000 символов.");
        return;
    }

    const { error } = await supabaseClient
        .from("messages")
        .update({ message: cleanMessage })
        .eq("id", item.id);

    if (error) {
        alert("Не удалось изменить сообщение.");
        console.error(error);
        return;
    }

    item.message = cleanMessage;
    message.textContent = "Сообщение: " + cleanMessage;
});

const deleteButton = document.createElement("button");
deleteButton.textContent = "Удалить";

deleteButton.addEventListener("click", async function() {
    if (!confirm("Точно удалить это сообщение?")) return;

    const { error } = await supabaseClient
        .from("messages")
        .delete()
        .eq("id", item.id);

    if (error) {
        alert("Не удалось удалить сообщение.");
        console.error(error);
        return;
    }

    card.remove();
});

card.append(name, email, message, editButton, deleteButton);
        messagesBlock.appendChild(card);
    });
}
document.getElementById("logoutButton").addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Не удалось выйти из аккаунта.");
        console.error(error);
        return;
    }

    messagesBlock.innerHTML = "";
window.location.replace("admin.html");
    loginForm.style.display = "flex";
    loginForm.reset();

    this.style.display = "none";
    status.textContent = "Вы вышли из панели администратора.";
});
async function checkAdminSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
document.body.style.display = "block";
        loginForm.style.display = "flex";
        messagesBlock.innerHTML = "";
        document.getElementById("logoutButton").style.display = "none";
        return;
    }

    loginForm.style.display = "none";
    document.getElementById("logoutButton").style.display = "block";

    loadMessages();
}

const newPasswordForm = document.getElementById("newPasswordForm");

async function checkRecoveryLink() {
    const hash = window.location.hash;

    if (hash.includes("type=recovery")) {
        const { data, error } = await supabaseClient.auth.getSession();

        if (error || !data.session) {
            status.textContent = "Ссылка восстановления недействительна или устарела.";
            return;
        }

        loginForm.style.display = "none";
        newPasswordForm.style.display = "flex";
        status.textContent = "Введите новый пароль.";
    }
}

newPasswordForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const password = document.getElementById("newPassword").value;

    const { error } = await supabaseClient.auth.updateUser({
        password: password
    });

    if (error) {
        status.textContent = "Ошибка смены пароля: " + error.message;
        return;
    }

    status.textContent = "Пароль успешно изменён!";
    newPasswordForm.reset();
    newPasswordForm.style.display = "none";
    loginForm.style.display = "flex";
});

async function initializeAdminPage() {
    if (window.location.hash.includes("type=recovery")) {
        await checkRecoveryLink();
    } else {
        await checkAdminSession();
    }
}

initializeAdminPage();
