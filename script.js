
function toggleTheme() {
    document.body.classList.toggle("light-theme");
}

function searchProjects() {
    let input = document.getElementById("projectSearch").value.toLowerCase();
    let projects = document.querySelectorAll(".project-card");

    projects.forEach(function(project) {
        let name = project.querySelector("h3").textContent.toLowerCase();

        if (name.includes(input)) {
            project.style.display = "block";
        } else {
            project.style.display = "none";
        }
    });
}

function countProjects() {
    let projects = document.querySelectorAll(".project-card").length;
    document.getElementById("projectCount").textContent = projects;
}

countProjects();

const supabaseUrl = "https://unjgxddhodxirxqhxhwn.supabase.co";
const supabaseKey ="sb_publishable_k9W4LvNQ9ww9MDRdpCs6eg_Fnetq46w";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

document.getElementById("contactForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("visitorName").value.trim();
    const email = document.getElementById("visitorEmail").value.trim();
    const message = document.getElementById("visitorMessage").value.trim();
    const output = document.getElementById("formMessage");

    if (!name || !email || !message) {
        output.textContent = "Заполните все поля!";
        return;
    }

    output.textContent = "Отправка сообщения...";

    const { error } = await supabaseClient
        .from("messages")
        .insert([{
            name: name,
            email: email,
            message: message,
            created_at: new Date().toISOString()
        }]);

    if (error) {
        console.error("Ошибка отправки:", error);
        output.textContent = "Не удалось отправить сообщение. Попробуйте позже.";
        return;
    }

    output.textContent = "Сообщение успешно отправлено!";
    this.reset();
});

   