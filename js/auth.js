
const authContainer = document.getElementById("authContainer");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

document.getElementById("showSignup").addEventListener("click", (e) => {
    e.preventDefault();
    loginForm.style.display = "none";
    signupForm.style.display = "block";
});

document.getElementById("showLogin").addEventListener("click", (e) => {
    e.preventDefault();
    signupForm.style.display = "none";
    loginForm.style.display = "block";
});

async function saveUserProfile(user) {
    const {data:existingProfile,error:selectError} = await window.supabaseClient
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

    if (selectError) {
        alert("Profile Error: " + selectError.message);
        return false;
    }

    if (!existingProfile) {
        const {error} = await window.supabaseClient
            .from("profiles")
            .insert({
                id: user.id,
                full_name: user.user_metadata?.full_name || ""
            });

        if (error) {
            alert("Profile Error: " + error.message);
            return false;
        }
    }

    return true;
}

async function openUserApp(user) {
    if (!user) return;

    window.setActiveUser(user.id);

    const saved = await saveUserProfile(user);
    if (!saved) return;

    await loadProfileFromSupabase(user);

    await loadCoursesFromSupabase();
    await loadAssignmentsFromSupabase();
    await loadAttendanceFromSupabase();
    await loadGPARecordsFromSupabase();

    authContainer.style.display = "none";

    renderDashboard();
}

document.getElementById("signupBtn").addEventListener("click", async () => {
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    const {data,error} = await window.supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: {full_name: name}
        }
    });

    if (error) {
        alert(error.message);
        return;
    }

    if (data.session && data.user) {
        await openUserApp(data.user);
    } else {
        alert("Account created! Please confirm your email, then login.");
        signupForm.style.display = "none";
        loginForm.style.display = "block";
    }
});

document.getElementById("loginBtn").addEventListener("click", async () => {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter your email and password.");
        return;
    }

    const {data,error} = await window.supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        alert(error.message);
        return;
    }

    await openUserApp(data.user);
});

async function checkAuthSession() {
    const {data,error} = await window.supabaseClient.auth.getSession();

    if (error) {
        console.error(error.message);
        return;
    }

    if (data.session) {
        await openUserApp(data.session.user);
    }
}

document.getElementById("logoutBtn").addEventListener("click", async (e) => {
    e.preventDefault();

    const confirmLogout = confirm("Are you sure you want to logout?");
    if (!confirmLogout) return;

    const {error} = await window.supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    window.setActiveUser(null);

    authContainer.style.display = "flex";
    loginForm.style.display = "block";
    signupForm.style.display = "none";

    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPassword").value = "";

    showToast("Logged out successfully!");
});

// Forgot Password
document.getElementById("forgotPassword").addEventListener("click", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();

    if (!email) {
        alert("Please enter your email address first.");
        return;
    }

    const {error} = await window.supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin
    });

    if (error) {
        alert("Password reset failed: " + error.message);
        return;
    }

    alert("Password reset link has been sent to your email.");
});

// Reset Password Form
window.supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
        authContainer.style.display = "flex";
        loginForm.style.display = "none";
        signupForm.style.display = "none";
        document.getElementById("resetPasswordForm").style.display = "block";
    }
});

// Update New Password
document.getElementById("updatePasswordBtn").addEventListener("click", async () => {
    const password = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmNewPassword").value;

    if (!password || !confirmPassword) {
        alert("Please fill in both password fields.");
        return;
    }

    if (password.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    const {error} = await window.supabaseClient.auth.updateUser({
        password: password
    });

    if (error) {
        alert("Password update failed: " + error.message);
        return;
    }

    const {error:signOutError} = await window.supabaseClient.auth.signOut();

    if (signOutError) {
        alert("Password updated, but logout failed: " + signOutError.message);
        return;
    }

    window.setActiveUser(null);

    document.getElementById("resetPasswordForm").style.display = "none";
    loginForm.style.display = "block";
    signupForm.style.display = "none";
    authContainer.style.display = "flex";

    document.getElementById("newPassword").value = "";
    document.getElementById("confirmNewPassword").value = "";

    alert("Password updated successfully! Please login with your new password.");
});

// Back to Login
document.getElementById("backToLogin").addEventListener("click", (e) => {
    e.preventDefault();

    document.getElementById("resetPasswordForm").style.display = "none";
    signupForm.style.display = "none";
    loginForm.style.display = "block";
});

// Password Show / Hide
document.querySelectorAll(".password-toggle").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (input.type === "password") {
            input.type = "text";
            button.setAttribute("aria-label", "Hide password");

            button.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 3l18 18"/>
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3 3.8"/>
                    <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8"/>
                </svg>`;
        } else {
            input.type = "password";
            button.setAttribute("aria-label", "Show password");

            button.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
                    <circle cx="12" cy="12" r="3"/>
                </svg>`;
        }
    });
});

checkAuthSession();
