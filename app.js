const SUPABASE_URL = "https://dbiiuhpunngzjvdxgbwm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_d7YVYLHbrY5cQIFCfvc2kw_HtVV3tKj";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUser = null;
let currentSessionId = null;

const signUpForm = document.getElementById("sign-up-form");
const signInForm = document.getElementById("sign-in-form");
const signOutButton = document.getElementById("sign-out-button");
const authStatus = document.getElementById("auth-status");
const userInfo = document.getElementById("user-info");
const appSection = document.getElementById("app");
const createSessionForm = document.getElementById("create-session-form");
const sessionsList = document.getElementById("sessions-list");
const sessionDetails = document.getElementById("session-details");

async function handleSignUp(event) {
  event.preventDefault();
  const email = signUpForm.email.value;
  const password = signUpForm.password.value;

  const { data, error } = await supabaseClient.auth.signUp({ email, password });
  if (error) {
    console.error("Supabase signUp error:", error, data);
    updateStatus(`Sign up error: ${error.message}`, true);
    return;
  }

  console.log("Sign up response:", data);
  updateStatus("Sign up successful! Check your email for confirmation.", false);
  signUpForm.reset();
}

async function handleSignIn(event) {
  event.preventDefault();
  const email = signInForm.email.value;
  const password = signInForm.password.value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    console.error("Supabase signIn error:", error, data);
    const message = error.message || "Sign in failed. Check your credentials.";
    updateStatus(`Sign in error: ${message}`, true);
    return;
  }

  console.log("Sign in response:", data);
  updateStatus("Signed in successfully.", false);
  signInForm.reset();
  updateUserState(data.user);
}

async function handleSignOut() {
  await supabaseClient.auth.signOut();
  updateStatus("Signed out.", false);
  updateUserState(null);
}

function updateStatus(message, isError) {
  authStatus.textContent = message;
  authStatus.classList.toggle("error", isError);
}

function updateUserState(user) {
  currentUser = user;

  if (user) {
    userInfo.innerHTML = `
      <p><strong>Signed in as:</strong> ${user.email}</p>
      <p><strong>User ID:</strong> ${user.id}</p>
    `;
    userInfo.classList.add("signed-in");
    signOutButton.classList.remove("hidden");
    appSection.classList.remove("hidden");
    loadSessions();
  } else {
    userInfo.innerHTML = `<p>You are not signed in yet.</p>`;
    userInfo.classList.remove("signed-in");
    signOutButton.classList.add("hidden");
    appSection.classList.add("hidden");
    sessionsList.innerHTML = "";
    sessionDetails.innerHTML = `<p>Select a session to view chapters, comments, and reactions.</p>`;
    currentSessionId = null;
  }
}

async function initializeAuth() {
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    updateStatus(`Auth error: ${error.message}`, true);
  }
  updateUserState(error ? null : data.session?.user ?? null);

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateUserState(session?.user ?? null);
  });
}

async function loadSessions() {
  if (!currentUser) return;

  const { data, error } = await supabaseClient
    .from("sessions")
    .select("id, title, author, owner_id, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    updateStatus(`Unable to load sessions: ${error.message}`, true);
    return;
  }

  if (!data || data.length === 0) {
    sessionsList.innerHTML = `<p>No sessions available yet. Create one above.</p>`;
    return;
  }

  sessionsList.innerHTML = data
    .map(
      (session) => `
        <div class="session-item">
          <h5>${escapeHtml(session.title)}</h5>
          <p><strong>Book:</strong> ${escapeHtml(session.author)}</p>
          <p><strong>Owner ID:</strong> ${escapeHtml(session.owner_id)}</p>
          <div class="session-actions">
            <button class="button button-secondary view-session" data-session-id="${session.id}">View</button>
          </div>
        </div>
      `
    )
    .join("");
}

async function createSession(event) {
  event.preventDefault();
  if (!currentUser) return;

  const sessionName = createSessionForm.sessionName.value.trim();
  const bookTitle = createSessionForm.bookTitle.value.trim();
  const bookAuthor = createSessionForm.bookAuthor.value.trim();
  const chapterList = createSessionForm.chapterList.value
    .split(",")
    .map((chapter) => chapter.trim())
    .filter(Boolean);

  if (!sessionName || !bookTitle || !bookAuthor || chapterList.length === 0) {
    updateStatus("Please provide a session name, book details, and at least one chapter.", true);
    return;
  }

  const { data: session, error: sessionError } = await supabaseClient
    .from("sessions")
    .insert([
      {
        owner_id: currentUser.id,
        title: sessionName,
        author: bookAuthor,
      },
    ])
    .select("id")
    .single();

  if (sessionError) {
    updateStatus(`Session creation failed: ${sessionError.message}`, true);
    return;
  }

  const chapterRows = chapterList.map((chapterTitle, index) => ({
    session_id: session.id,
    chapter_number: index + 1,
    title: chapterTitle,
  }));

  const { error: chaptersError } = await supabaseClient.from("chapters").insert(chapterRows);
  if (chaptersError) {
    updateStatus(`Chapter creation failed: ${chaptersError.message}`, true);
    return;
  }

  const { error: memberError } = await supabaseClient.from("session_members").insert([
    {
      session_id: session.id,
      user_id: currentUser.id,
    },
  ]);

  if (memberError) {
    updateStatus(`Could not join newly created session: ${memberError.message}`, true);
    return;
  }

  updateStatus("Session created successfully!", false);
  createSessionForm.reset();
  await loadSessions();
  await loadSessionDetails(session.id);
}

async function loadSessionDetails(sessionId) {
  if (!currentUser) return;

  currentSessionId = sessionId;

  const [{ data: session, error: sessionError }, { data: chapters, error: chapterError }] = await Promise.all([
    supabaseClient.from("sessions").select("*").eq("id", sessionId).single(),
    supabaseClient.from("chapters").select("chapter_number, title").eq("session_id", sessionId).order("chapter_number", { ascending: true }),
  ]);

  if (sessionError) {
    updateStatus(`Unable to load session: ${sessionError.message}`, true);
    return;
  }

  if (chapterError) {
    updateStatus(`Unable to load chapters: ${chapterError.message}`, true);
    return;
  }

  const { data: membership } = await supabaseClient
    .from("session_members")
    .select("id")
    .eq("session_id", sessionId)
    .eq("user_id", currentUser.id)
    .maybeSingle();

  const isMember = Boolean(membership) || session.owner_id === currentUser.id;

  const { data: comments, error: commentsError } = await supabaseClient
    .from("comments")
    .select("id, user_id, content, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false });

  if (commentsError) {
    updateStatus(`Unable to load comments: ${commentsError.message}`, true);
    return;
  }

  const commentIds = comments.map((comment) => comment.id);
  let reactions = [];
  if (commentIds.length > 0) {
    const { data: reactionData, error: reactionError } = await supabaseClient
      .from("reactions")
      .select("id, comment_id, user_id, type")
      .in("comment_id", commentIds);
    if (reactionError) {
      updateStatus(`Unable to load reactions: ${reactionError.message}`, true);
      return;
    }
    reactions = reactionData || [];
  }

  const reactionMap = reactions.reduce((map, reaction) => {
    map[reaction.comment_id] = map[reaction.comment_id] || { count: 0, mine: false };
    map[reaction.comment_id].count += 1;
    if (reaction.user_id === currentUser.id) {
      map[reaction.comment_id].mine = true;
      map[reaction.comment_id].reactionId = reaction.id;
    }
    return map;
  }, {});

  sessionDetails.innerHTML = `
    <div class="session-overview">
      <h4>${escapeHtml(session.title)}</h4>
      <p><strong>Book:</strong> ${escapeHtml(session.author)}</p>
      <p><strong>Owner ID:</strong> ${escapeHtml(session.owner_id)}</p>
      <p><strong>Chapters:</strong> ${chapters.length}</p>
      ${isMember ? `<p class="member-note">You are a member of this session.</p>` : `<button id="join-session-button" class="button button-primary">Join this session</button>`}
    </div>
    <div class="chapter-section">
      <h5>Chapter list</h5>
      <ul class="chapter-list">
        ${chapters.map((chapter) => `<li class="chapter-item">${chapter.chapter_number}. ${escapeHtml(chapter.title)}</li>`).join("")}
      </ul>
    </div>
    <div class="discussion-section">
      <h5>Discussion thread</h5>
      ${isMember ? `
        <form id="comment-form" class="comment-form">
          <label>
            Add a comment
            <textarea name="comment" placeholder="Share your thoughts..." required></textarea>
          </label>
          <button class="button button-primary" type="submit">Post Comment</button>
        </form>
      ` : `<p class="muted">Join the session to post comments and react.</p>`}
      <div class="comment-list">
        ${comments.length === 0 ? `<p>No comments yet. Be the first to start the discussion.</p>` : comments.map((comment) => {
          const reaction = reactionMap[comment.id] || { count: 0, mine: false };
          return `
            <div class="comment-item">
              <div class="comment-footer">
                <span><strong>${escapeHtml(comment.user_id)}</strong> · ${new Date(comment.created_at).toLocaleString()}</span>
                <button class="reaction-button" data-comment-id="${comment.id}">${reaction.mine ? 'Unlike' : 'Like'} (${reaction.count})</button>
              </div>
              <p>${escapeHtml(comment.content)}</p>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

async function joinSession() {
  if (!currentUser || !currentSessionId) return;

  const { error } = await supabaseClient.from("session_members").insert([
    {
      session_id: currentSessionId,
      user_id: currentUser.id,
    },
  ]);

  if (error) {
    updateStatus(`Unable to join session: ${error.message}`, true);
    return;
  }

  updateStatus("Joined the session successfully.", false);
  await loadSessionDetails(currentSessionId);
}

async function createComment(event) {
  event.preventDefault();
  if (!currentUser || !currentSessionId) return;

  const form = event.target;
  const content = form.comment.value.trim();
  if (!content) return;

  const { error } = await supabaseClient.from("comments").insert([
    {
      session_id: currentSessionId,
      user_id: currentUser.id,
      content,
    },
  ]);

  if (error) {
    updateStatus(`Unable to add comment: ${error.message}`, true);
    return;
  }

  form.reset();
  await loadSessionDetails(currentSessionId);
}

async function toggleReaction(commentId) {
  if (!currentUser || !commentId) return;

  const { data: existingReaction } = await supabaseClient
    .from("reactions")
    .select("id")
    .eq("comment_id", commentId)
    .eq("user_id", currentUser.id)
    .maybeSingle();

  if (existingReaction) {
    const { error } = await supabaseClient.from("reactions").delete().eq("id", existingReaction.id);
    if (error) {
      updateStatus(`Unable to remove reaction: ${error.message}`, true);
      return;
    }
  } else {
    const { error } = await supabaseClient.from("reactions").insert([
      {
        comment_id: commentId,
        user_id: currentUser.id,
        type: "like",
      },
    ]);
    if (error) {
      updateStatus(`Unable to add reaction: ${error.message}`, true);
      return;
    }
  }

  await loadSessionDetails(currentSessionId);
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

createSessionForm.addEventListener("submit", createSession);
signUpForm.addEventListener("submit", handleSignUp);
signInForm.addEventListener("submit", handleSignIn);
signOutButton.addEventListener("click", handleSignOut);

document.addEventListener("click", async (event) => {
  const target = event.target;

  if (target.matches(".view-session")) {
    const sessionId = target.dataset.sessionId;
    if (sessionId) {
      await loadSessionDetails(sessionId);
    }
  }

  if (target.matches("#join-session-button")) {
    await joinSession();
  }

  if (target.matches(".reaction-button")) {
    const commentId = target.dataset.commentId;
    await toggleReaction(commentId);
  }
});

document.addEventListener("submit", async (event) => {
  if (event.target.id === "comment-form") {
    await createComment(event);
  }
});

initializeAuth();
