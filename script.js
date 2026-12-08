/* =====================================
   VYBEX SUPABASE CONNECTION
===================================== */

const VYBEX_SUPABASE_URL =
    "https://dtiwbbnulvguhmqddwfz.supabase.co";

const VYBEX_SUPABASE_KEY =
    "sb_publishable_uALElt8GneyuNfuj3u6Smw_KwrBGTGh";

const supabaseClient = window.supabase.createClient(
    VYBEX_SUPABASE_URL,
    VYBEX_SUPABASE_KEY
);

console.log("VYBEX Supabase connection initialized.");

/* =====================================================
   VYBEX SOCIAL ENTERTAINMENT
   MAIN INTERACTIVE ENGINE
   CLEAN VERSION 2.0
===================================================== */


/* =====================================================
   1. ELEMENT SELECTORS AND HELPERS
===================================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function addListener(element, event, callback) {
    if (element) {
        element.addEventListener(event, callback);
    }
}

function activateScreen(screen) {
    if (screen) screen.classList.add("active");
}

function deactivateScreen(screen) {
    if (screen) screen.classList.remove("active");
}


/* =====================================================
   2. MAIN SCREEN ELEMENTS
===================================================== */

const navItems = $$(".nav-item");

const homeFeed = $(".video-feed");
const discoveryHome = document.getElementById("vybex-discovery-home");
const discoveryReturnButton = document.getElementById("discovery-return-button");
const topHeader = $(".top-header");
const feedTabs = $(".feed-tabs");

// Stop hidden feed videos so audio cannot continue behind Discovery or other screens.
function pauseVybexFeedVideos() {
    document.querySelectorAll(".video-feed video, .feed-video").forEach(video => {
        video.pause();
    });
}

// IMPORTANT: Select the individual tab buttons separately.
const feedTabButtons = $$(".feed-tabs .feed-tab, .feed-tabs button");

const exploreScreen = $("#explore-screen");
const aiStudioScreen = $("#ai-studio-screen");
const inboxScreen = $("#inbox-screen");
const profileScreen = $("#profile-screen");
const createScreen = $("#create-screen");
const cameraStudio = $("#camera-studio");


/* =====================================================
   3. SCREEN NAVIGATION
===================================================== */


function showPage(page) {

    // Stop feed playback before switching away from the video experience.
    pauseVybexFeedVideos();

    // Main navigation belongs to the main app screens
    const mainBottomNav = document.getElementById("main-bottom-nav");

    if (mainBottomNav) {
        mainBottomNav.style.display = "flex";
    }

    // Hide both Home experiences before switching screens
    if (homeFeed) homeFeed.style.display = "none";
    if (discoveryHome) discoveryHome.style.display = "none";
    if (discoveryReturnButton) discoveryReturnButton.style.display = "none";
    if (topHeader) topHeader.style.display = "none";
    if (feedTabs) feedTabs.style.display = "none";

    // Hide all other screens
    deactivateScreen(exploreScreen);
    deactivateScreen(aiStudioScreen);
    deactivateScreen(inboxScreen);
    deactivateScreen(profileScreen);
    deactivateScreen(createScreen);
    deactivateScreen(cameraStudio);

    // Update navigation buttons
    navItems.forEach(item => {
        item.classList.toggle("active", item.dataset.page === page);
    });

    // Display selected screen
    if (page === "home") {
        if (discoveryHome) discoveryHome.style.display = "block";
        if (homeFeed) homeFeed.style.display = "none";
        if (topHeader) topHeader.style.display = "";
        if (feedTabs) feedTabs.style.display = "none";
    }
    else if (page === "explore") {
        activateScreen(exploreScreen);
    }
    else if (page === "ai-studio") {
        activateScreen(aiStudioScreen);
    }
    else if (page === "inbox") {
        activateScreen(inboxScreen);
    }
    else if (page === "profile") {
        activateScreen(profileScreen);

        if (typeof loadVybexProfileVideos === "function") {
            loadVybexProfileVideos();
        }
    }
    else if (page === "create") {
        activateScreen(createScreen);
    }

} // END showPage()


// Bottom navigation
navItems.forEach(item => {

    addListener(item, "click", () => {
        showPage(item.dataset.page);
    });

});

/* =====================================
   VYBEX CONNECTIONS TABS
===================================== */

const connectionTabButtons = document.querySelectorAll(
    "[data-connection-tab]"
);

const discoverContent = document.getElementById(
    "connections-discover"
);

const requestsContent = document.getElementById(
    "connections-requests"
);

const messagesContent = document.getElementById(
    "connections-messages"
);

function showConnectionTab(tab) {

    if (discoverContent) {
        discoverContent.hidden = tab !== "discover";
    }

    if (requestsContent) {
        requestsContent.hidden = tab !== "requests";
    }

    if (messagesContent) {
        messagesContent.hidden = tab !== "messages";
    }

    connectionTabButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.connectionTab === tab
        );
       console.log("Connections tabs found:", connectionTabButtons.length);
    });

}

connectionTabButtons.forEach(button => {

    addListener(button, "click", () => {
        showConnectionTab(button.dataset.connectionTab);
    });

});
/* =====================================
   VYBEX CONNECTIONS DISCOVER
===================================== */

async function loadConnectionMembers() {

    const peopleList = document.getElementById(
        "connections-people-list"
    );

    const emptyState = document.getElementById(
        "connections-empty"
    );

    if (!peopleList) return;

    try {

        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) throw userError;

        if (!user) {
            if (emptyState) {
                emptyState.querySelector("h3").textContent =
                    "Sign in to discover members";
            }
            return;
        }

        const { data: members, error } = await supabaseClient
            .from("vybex_profiles")
            .select("id, display_name, username, bio, country, interests")
            .eq("is_discoverable", true)
            .neq("id", user.id);

        if (error) throw error;

        peopleList.querySelectorAll(
            ".connection-member-card"
        ).forEach(card => card.remove());

        if (!members || members.length === 0) {
            if (emptyState) emptyState.hidden = false;
            return;
        }

        if (emptyState) emptyState.hidden = true;

        members.forEach(member => {

            const card = document.createElement("article");
            card.className = "connection-member-card";

            const avatar = document.createElement("div");
            avatar.className = "connection-member-avatar";
            avatar.textContent = "👤";
            avatar.style.display = "grid";
            avatar.style.placeItems = "center";
            avatar.style.fontSize = "25px";

            const info = document.createElement("div");
            info.className = "connection-member-info";

            const name = document.createElement("h4");
            name.textContent = member.display_name || "VYBEX Member";

            const username = document.createElement("p");
            username.textContent = "@" + (member.username || "member");

            const country = document.createElement("p");
            country.textContent = member.country || "Country not provided";

            const bio = document.createElement("p");
            bio.textContent = member.bio || "Building friendships on VYBEX.";

            const interests = document.createElement("p");
            interests.className = "connection-member-interests";
            interests.textContent = Array.isArray(member.interests)
                ? member.interests.join(" · ")
                : "";

            info.append(name, username, country, bio, interests);
            card.append(avatar, info);
            peopleList.appendChild(card);
        });

    } catch (error) {
        console.error("Could not load connection members:", error);
    }
}
/* =====================================================
   4. FEED TABS
===================================================== */

feedTabButtons.forEach(tab => {

    addListener(tab, "click", () => {

        feedTabButtons.forEach(button => {
            button.classList.remove("active");
        });

        tab.classList.add("active");

        const selectedFeed = tab.dataset.feed;

        console.log("Selected feed:", selectedFeed);

    });

});


/* =====================================================
   5. CREATE MENU
===================================================== */

const createButton = $(".create-button");

addListener(createButton, "click", () => {

    navItems.forEach(nav => nav.classList.remove("active"));

    if (homeFeed) homeFeed.style.display = "none";
    if (discoveryHome) discoveryHome.style.display = "none";
    if (discoveryReturnButton) discoveryReturnButton.style.display = "none";
    if (topHeader) topHeader.style.display = "none";
    if (feedTabs) feedTabs.style.display = "none";

    deactivateScreen(exploreScreen);
    deactivateScreen(aiStudioScreen);
    deactivateScreen(inboxScreen);
    deactivateScreen(profileScreen);
    deactivateScreen(cameraStudio);

    activateScreen(createScreen);

});


/* =====================================================
   6. LIKE SYSTEM
===================================================== */

$$(".like-btn").forEach(button => {

    const countElement = button.querySelector("small");

    let likes = 245700;
    let liked = false;

    addListener(button, "click", () => {

        liked = !liked;

        likes += liked ? 1 : -1;

        button.classList.toggle("liked", liked);

        const icon = button.querySelector(".action-icon");

        if (icon) {
            icon.style.color = liked ? "#FF2878" : "#FFFFFF";
            icon.style.transform = liked ? "scale(1.3)" : "scale(1)";
        }

        if (countElement) {
            countElement.textContent =
                (likes / 1000).toFixed(1) + "K";
        }

    });

});


/* =====================================================
   7. FOLLOW SYSTEM
===================================================== */

$$(".creator-follow").forEach(button => {

    addListener(button, "click", () => {

        const plus = button.querySelector(".follow-plus");

        const following = button.classList.toggle("following");

        if (plus) {
            plus.textContent = following ? "✓" : "+";
        }

    });

});


/* =====================================================
   8. SEARCH BUTTON
===================================================== */

addListener($("#search-btn"), "click", () => {

    const search = prompt(
        "What would you like to discover on VYBEX?"
    );

    if (search && search.trim()) {
        alert("Searching VYBEX for: " + search.trim());
    }

});

/* =====================================================
   9. VYBEX NOTIFICATIONS SYSTEM
===================================================== */

const vybexNotificationsScreen =
    document.querySelector("#vybex-notifications-screen");

let vybexNotificationsData = [];
let vybexNotificationFilter = "all";

// INJECT NOTIFICATION STYLES
if (!document.querySelector("#vybex-notification-styles")) {

    const notificationStyles = document.createElement("style");
    notificationStyles.id = "vybex-notification-styles";

    notificationStyles.textContent = `
        .vybex-notifications-screen {
            position:fixed;
            inset:0;
            z-index:9000;
            display:none;
            flex-direction:column;
            overflow-y:auto;
            background:#080B18;
            color:white;
            padding:15px;
            box-sizing:border-box;
        }

        .notifications-header {
            display:flex;
            align-items:center;
            gap:12px;
            min-height:65px;
            border-bottom:1px solid #202b43;
        }

        .notifications-header h2 {
            font-size:17px;
            margin:0;
            letter-spacing:1px;
        }

        .notifications-header h2 span {
            color:#00d9ff;
        }

        .notifications-header small {
            color:#91a1bd;
            font-size:11px;
        }

        #notifications-back,
        #notifications-read-all {
            border:1px solid #293957;
            border-radius:10px;
            padding:9px 12px;
            background:#111b31;
            color:white;
        }

        #notifications-read-all {
            margin-left:auto;
            font-size:11px;
        }

        .notifications-summary {
            display:flex;
            justify-content:space-between;
            align-items:center;
            padding:18px;
            margin-top:18px;
            border:1px solid #183b60;
            border-radius:17px;
            background:linear-gradient(120deg,#10284a,#11152c);
        }

        .notifications-summary strong {
            display:block;
            font-size:27px;
            color:#00d9ff;
        }

        .notifications-summary small {
            color:#a6b5ce;
        }

        .notifications-summary span {
            font-size:28px;
            color:#00d9ff;
        }

        .notifications-tabs {
            display:flex;
            gap:10px;
            margin:20px 0 12px;
        }

        .notification-filter {
            border:1px solid #293957;
            border-radius:20px;
            padding:9px 20px;
            background:#111b31;
            color:#aebbd0;
        }

        .notification-filter.active {
            background:#0757c9;
            border-color:#00d9ff;
            color:white;
        }

        .notification-item {
            display:flex;
            align-items:center;
            gap:12px;
            padding:14px 10px;
            border-bottom:1px solid #202b43;
            cursor:pointer;
        }

        .notification-item.unread {
            background:rgba(0,217,255,.055);
        }

        .notification-avatar {
            width:43px;
            height:43px;
            min-width:43px;
            border-radius:50%;
            object-fit:cover;
            background:#172b4b;
        }

        .notification-avatar-fallback {
            display:flex;
            align-items:center;
            justify-content:center;
            color:#00d9ff;
            font-weight:900;
        }

        .notification-content {
            flex:1;
            min-width:0;
        }

        .notification-content p {
            margin:0 0 5px;
            font-size:13px;
            line-height:1.5;
            overflow-wrap:anywhere;
        }

        .notification-content small {
            color:#8394b1;
            font-size:10px;
        }

        .notification-unread-dot {
            width:8px;
            height:8px;
            min-width:8px;
            border-radius:50%;
            background:#00d9ff;
        }

        .notifications-empty {
            text-align:center;
            padding:55px 15px;
            color:#a6b5ce;
        }

        .notifications-empty div {
            font-size:40px;
            color:#00d9ff;
        }

        .notifications-empty h3 {
            color:white;
        }

        .notifications-loading {
            text-align:center;
            padding:30px;
            color:#91a1bd;
        }
    `;

    document.head.appendChild(notificationStyles);
}


// LOAD NOTIFICATIONS
async function loadVybexNotifications() {

    const list = $("#notifications-list");
    const empty = $("#notifications-empty");
    const count = $("#notifications-unread-count");

    if (!list || !empty || !count) return;

    list.innerHTML =
        '<div class="notifications-loading">Loading your activity...</div>';

    empty.style.display = "none";

    try {

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const currentUser = authData?.user;

        if (!currentUser) {
            list.textContent = "Please sign in to view your notifications.";
            count.textContent = "0";
            return;
        }

        const { data, error } = await supabaseClient
            .from("vybex_notifications")
            .select("*")
            .eq("recipient_id", currentUser.id)
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) throw error;

        vybexNotificationsData = data || [];

        // GET CREATOR PROFILES
        const actorIds = [
            ...new Set(
                vybexNotificationsData
                    .map(item => item.actor_id)
                    .filter(Boolean)
            )
        ];

        let profileMap = new Map();

        if (actorIds.length) {

            const { data: profiles, error: profileError } =
                await supabaseClient
                    .from("vybex_profiles")
                    .select("id, username, display_name, avatar_url")
                    .in("id", actorIds);

            if (profileError) {
                console.warn("VYBEX notification profiles:", profileError);
            }

            (profiles || []).forEach(profile => {
                profileMap.set(profile.id, profile);
            });
        }

        window.vybexNotificationProfiles = profileMap;

        renderVybexNotifications();

    } catch (error) {

        console.error("VYBEX Notifications Error:", error);

        list.textContent =
            "Unable to load notifications. Please refresh and try again.";
    }
}


// RENDER NOTIFICATIONS
function renderVybexNotifications() {

    const list = $("#notifications-list");
    const empty = $("#notifications-empty");
    const count = $("#notifications-unread-count");

    if (!list || !empty || !count) return;

    const unreadCount =
        vybexNotificationsData.filter(item => !item.is_read).length;

    count.textContent = unreadCount;

    const filtered = vybexNotificationsData.filter(item => {

        if (vybexNotificationFilter === "unread") {
            return !item.is_read;
        }

        return true;
    });

    list.replaceChildren();

    if (!filtered.length) {
        empty.style.display = "block";
        list.style.display = "none";
        return;
    }

    empty.style.display = "none";
    list.style.display = "block";

    filtered.forEach(notification => {

        const profile =
            window.vybexNotificationProfiles?.get(notification.actor_id);

        const creatorName =
            profile?.display_name ||
            (profile?.username ? "@" + profile.username : "Someone");

        const item = document.createElement("div");

        item.className =
            "notification-item" +
            (notification.is_read ? "" : " unread");

        const avatar = document.createElement("div");
        avatar.className = "notification-avatar";

        if (profile?.avatar_url) {

            const image = document.createElement("img");
            image.src = profile.avatar_url;
            image.alt = "";
            image.className = "notification-avatar";
            avatar.replaceWith(image);

        } else {

            avatar.classList.add("notification-avatar-fallback");
            avatar.textContent =
                creatorName.charAt(0).toUpperCase();
        }

        const content = document.createElement("div");
        content.className = "notification-content";

        const message = document.createElement("p");
        message.textContent =
            creatorName + " " + notification.message;

        const time = document.createElement("small");
        time.textContent =
            new Date(notification.created_at).toLocaleString();

        content.append(message, time);

        item.append(avatar, content);

        if (!notification.is_read) {

            const dot = document.createElement("span");
            dot.className = "notification-unread-dot";
            item.appendChild(dot);
        }

        item.addEventListener("click", async () => {

            if (notification.is_read) return;

            try {

                const { error } = await supabaseClient
                    .from("vybex_notifications")
                    .update({ is_read: true })
                    .eq("id", notification.id);

                if (error) throw error;

                notification.is_read = true;

                renderVybexNotifications();

            } catch (error) {
                console.error("Mark notification read:", error);
            }
        });

        list.appendChild(item);
    });
}


// OPEN NOTIFICATIONS SCREEN
addListener($("#notification-btn"), "click", async () => {

    if (!vybexNotificationsScreen) {
        console.error("VYBEX notifications screen not found.");
        return;
    }

    vybexNotificationsScreen.style.display = "flex";

    vybexNotificationFilter = "all";

    document.querySelectorAll(".notification-filter")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === "all"
            );
        });

    await loadVybexNotifications();
});


// BACK BUTTON
addListener($("#notifications-back"), "click", () => {

    if (vybexNotificationsScreen) {
        vybexNotificationsScreen.style.display = "none";
    }
});


// ALL / UNREAD FILTERS
document.querySelectorAll(".notification-filter")
    .forEach(button => {

        button.addEventListener("click", () => {

            vybexNotificationFilter = button.dataset.filter;

            document.querySelectorAll(".notification-filter")
                .forEach(tab => {
                    tab.classList.toggle("active", tab === button);
                });

            renderVybexNotifications();
        });
    });


// MARK ALL AS READ
addListener($("#notifications-read-all"), "click", async () => {

    try {

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const currentUser = authData?.user;

        if (!currentUser) return;

        const { error } = await supabaseClient
            .from("vybex_notifications")
            .update({ is_read: true })
            .eq("recipient_id", currentUser.id)
            .eq("is_read", false);

        if (error) throw error;

        vybexNotificationsData.forEach(item => {
            item.is_read = true;
        });

        renderVybexNotifications();

    } catch (error) {

        console.error("VYBEX mark all read error:", error);
        alert("Unable to mark notifications as read.");
    }
});



/* =====================================================
   10. COMMENTS SYSTEM
===================================================== */

const commentsOverlay = $("#comments-overlay");
const closeComments = $("#close-comments");
const commentInput = $("#comment-input");
const postComment = $("#post-comment");
const commentsList = $("#comments-list");

addListener($(".comment-btn"), "click", () => {

    activateScreen(commentsOverlay);

    if (commentsOverlay) {
        commentsOverlay.classList.add("show");
    }

});

addListener(closeComments, "click", () => {

    if (commentsOverlay) {
        commentsOverlay.classList.remove("show");
        deactivateScreen(commentsOverlay);
    }

});

addListener(commentsOverlay, "click", event => {

    if (event.target === commentsOverlay) {
        commentsOverlay.classList.remove("show");
        deactivateScreen(commentsOverlay);
    }

});

function submitComment() {

    if (!commentInput || !commentsList) return;

    const message = commentInput.value.trim();

    if (!message) return;

    const comment = document.createElement("div");

    comment.className = "comment";

    comment.innerHTML = `
        <div class="comment-avatar">Y</div>
        <div class="comment-content">
            <strong>@You</strong>
            <p></p>
        </div>
    `;

    comment.querySelector("p").textContent = message;

    commentsList.appendChild(comment);

    commentInput.value = "";

    commentsList.scrollTop = commentsList.scrollHeight;

}

addListener(postComment, "click", submitComment);

addListener(commentInput, "keydown", event => {

    if (event.key === "Enter") {
        submitComment();
    }

});


/* =====================================================
   11. SHARE SYSTEM
===================================================== */

addListener($(".share-btn"), "click", async () => {

    const shareData = {
        title: "VYBEX",
        text: "Discover the vibe. Share the world!",
        url: window.location.href
    };

    if (navigator.share) {

        try {
            await navigator.share(shareData);
        } catch (error) {
            console.log("Share cancelled or unavailable.");
        }

    }

    else if (navigator.clipboard) {

        try {
            await navigator.clipboard.writeText(shareData.url);
            alert("VYBEX link copied!");

        } catch (error) {
            alert("Sharing is not available in this browser.");
        }

    }

    else {
        alert("Sharing is not available in this browser.");
    }

});


/* =====================================================
   12. MUSIC BUTTON
===================================================== */

addListener($(".music-disc"), "click", () => {

    alert("VYBEX Original Sound");

});


/* =====================================================
   13. CAMERA ENGINE
===================================================== */

const cameraVideo = $("#camera-stream");
const cameraPlaceholder = $("#camera-placeholder");

let cameraStream = null;
let currentCamera = "environment";

async function startVybexCamera() {

    try {

        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {

            alert("Camera requires HTTPS or localhost.");
            return;

        }

        // Stop previous camera stream
        if (cameraStream) {

            cameraStream.getTracks().forEach(track => {
                track.stop();
            });

        }

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: {
                    ideal: currentCamera
                }
            },

            audio: true

        });

        if (!cameraVideo) return;

        cameraVideo.srcObject = cameraStream;
        cameraVideo.style.display = "block";

        if (cameraPlaceholder) {
            cameraPlaceholder.style.display = "none";
        }

        await cameraVideo.play();

    }

    catch (error) {

        console.error("Camera error:", error);

        alert(
            "Camera error: " + error.name +
            "\nDetails: " + error.message
        );

    }

}


function stopVybexCamera() {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;

    }

    if (cameraVideo) {
        cameraVideo.srcObject = null;
        cameraVideo.style.display = "none";
    }

    if (cameraPlaceholder) {
        cameraPlaceholder.style.display = "flex";
    }

}


/* =====================================================
   14. VYBEX UPLOAD STUDIO
===================================================== */

const uploadStudioScreen = document.getElementById("upload-studio");
const uploadFileInput = document.getElementById("vybex-video-file");
const uploadPreview = document.getElementById("upload-video-preview");
const uploadPlaceholder = document.getElementById("upload-placeholder");
const uploadStatus = document.getElementById("upload-status");
const uploadCaption = document.getElementById("upload-caption");
const publishVideoButton = document.getElementById("publish-video");

let vybexUploadPreviewURL = null;
let selectedVybexVideo = null;

// CREATE STUDIO CLICK HANDLER
document.addEventListener("click", event => {

    const target = event.target;

    if (!(target instanceof Element)) return;

    if (target.closest('[data-create="camera"]')) {
        deactivateScreen(createScreen);
        activateScreen(cameraStudio);
        startVybexCamera();
    }

    else if (target.closest("#camera-back")) {
        stopVybexCamera();
        deactivateScreen(cameraStudio);
        activateScreen(createScreen);
    }

    else if (target.closest("#close-creation")) {
        stopVybexCamera();
        deactivateScreen(createScreen);
        showPage("home");
    }

    else if (target.closest('[data-create="editor"]')) {
        alert("VYBEX Video Editor is coming next!");
    }

    else if (target.closest('[data-create="upload"]')) {
        deactivateScreen(createScreen);
        activateScreen(uploadStudioScreen);
    }

    else if (target.closest("#upload-back")) {
        deactivateScreen(uploadStudioScreen);
        activateScreen(createScreen);
    }

    else if (target.closest("#choose-video")) {
        uploadFileInput.click();
    }

});


// SELECT VIDEO
uploadFileInput.addEventListener("change", () => {
    const file = uploadFileInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("video/")) {
        uploadStatus.textContent = "Please select a valid video.";
        return;
    }

    if (file.size > 50 * 1024 * 1024) {
        uploadStatus.textContent = "Video must be below 50 MB.";
        return;
    }

    if (vybexUploadPreviewURL) {
        URL.revokeObjectURL(vybexUploadPreviewURL);
    }

    selectedVybexVideo = file;
    vybexUploadPreviewURL = URL.createObjectURL(file);

    uploadPreview.pause();
    uploadPreview.removeAttribute("src");
    uploadPreview.load();

    uploadPreview.src = vybexUploadPreviewURL;
    uploadPreview.style.display = "block";
    uploadPreview.load();

    uploadPlaceholder.style.display = "none";
    publishVideoButton.disabled = false;

    uploadStatus.textContent =
        "Video selected: " + file.name;

    uploadPreview.onloadeddata = () => {
        console.log("VYBEX preview ready.");
        uploadStatus.textContent = "Video ready to publish.";
    };

    uploadPreview.onerror = () => {
        console.error("Preview loading error:", uploadPreview.error);
        uploadStatus.textContent =
            "This video format could not be previewed.";
    };
});

// PUBLISH VIDEO TO SUPABASE
publishVideoButton.addEventListener("click", async () => {

    if (!selectedVybexVideo) {
        uploadStatus.textContent = "Choose a video first.";
        return;
    }

    publishVideoButton.disabled = true;

    let uploadedPath = null;

    try {

        uploadStatus.textContent = "Checking your account...";

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const user = authData.user;

        if (!user) {
            throw new Error("Please sign in before publishing.");
        }

        const file = selectedVybexVideo;

        const extension =
            file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";

        const filePath =
            user.id + "/" + Date.now() + "." + extension;

        uploadStatus.textContent = "Uploading video to VYBEX cloud...";

        const { error: storageError } =
            await supabaseClient.storage
                .from("vybex-videos")
                .upload(filePath, file, {
                    cacheControl: "3600",
                    upsert: false,
                    contentType: file.type
                });

        if (storageError) throw storageError;

        uploadedPath = filePath;

        uploadStatus.textContent = "Saving video information...";

        const { error: databaseError } =
            await supabaseClient
                .from("vybex_videos")
                .insert({
                    owner_id: user.id,
                    caption: uploadCaption.value.trim(),
                    video_path: filePath,
                    source_type: "user",
                    status: "published"
                });

        if (databaseError) throw databaseError;

        uploadStatus.textContent =
            "🎉 Video successfully published to VYBEX!";
selectedVybexVideo = null;
uploadFileInput.value = "";
uploadCaption.value = "";

uploadPreview.pause();
uploadPreview.removeAttribute("src");
uploadPreview.load();

uploadPreview.style.display = "none";
uploadPlaceholder.style.display = "flex";

if (vybexUploadPreviewURL) {
    URL.revokeObjectURL(vybexUploadPreviewURL);
    vybexUploadPreviewURL = null;
}

publishVideoButton.disabled = true;

        // Refresh Home feed if its loader is available
        if (typeof loadVybexCloudVideos === "function") {
            await loadVybexCloudVideos();
        }

    } catch (error) {

        console.error("VYBEX PUBLISH ERROR:", error);

        // Remove uploaded file if database insertion failed
        if (uploadedPath) {
            const { error: cleanupError } =
                await supabaseClient.storage
                    .from("vybex-videos")
                    .remove([uploadedPath]);

            if (cleanupError) {
                console.error("Upload cleanup error:", cleanupError);
            }
        }

        uploadStatus.textContent =
            "Publishing failed: " + error.message;

        publishVideoButton.disabled = false;

    }

});


/* =====================================================
   15. CAMERA SWITCHING
===================================================== */

addListener($("#switch-camera"), "click", async () => {

    currentCamera =
        currentCamera === "environment"
            ? "user"
            : "environment";

    await startVybexCamera();

});


/* =====================================================
   16. PROFILE ELEMENTS
===================================================== */

const editProfileScreen = $("#edit-profile-screen");

const editProfileButton = $("#edit-profile");
const editProfileBack = $("#edit-profile-back");
const saveProfileButton = $("#save-profile");

const profileNameInput = $("#profile-name-input");
const profileUsernameInput = $("#profile-username-input");
const profileBioInput = $("#profile-bio-input");
const profileCountryInput = $("#profile-country-input");
const profileInterestInputs = document.querySelectorAll(
    'input[name="profile-interest"]'
);
const profilePhotoInput = $("#profile-photo-input");
const editAvatarPreview = $("#edit-avatar-preview");

const profileNameDisplay = $(".profile-username");
const profileHandleDisplay = $(".profile-handle");
const profileBioDisplay = $(".profile-bio");
const profileAvatarDisplay = $(".profile-avatar");

let selectedProfilePhoto = "";



/* =====================================================
   17. UPDATE VYBEX PROFILE PHOTO
===================================================== */

function updateVybexProfilePhoto(photo) {

    if (!photo) return;

    const avatars = document.querySelectorAll(
        "#open-photo-viewer, .profile-avatar, .creator-avatar"
    );

    avatars.forEach(avatar => {

        avatar.style.setProperty(
            "background-image",
            `url("${photo}")`,
            "important"
        );

        avatar.style.setProperty("background-size", "cover", "important");
        avatar.style.setProperty("background-position", "center center", "important");
        avatar.style.setProperty("background-repeat", "no-repeat", "important");

        const letter = avatar.querySelector("span");

        if (letter) letter.style.display = "none";
    });

    document.querySelectorAll(".video-creator-avatar").forEach(img => {
        img.src = photo;
    });
}



/* =====================================================
   18. OPEN PROFILE EDITOR
===================================================== */

function openProfileEditor() {

    if (!profileNameInput ||
        !profileUsernameInput ||
        !profileBioInput) return;

    profileNameInput.value =
        profileNameDisplay?.textContent.trim() || "";

    profileUsernameInput.value =
        profileHandleDisplay?.textContent.replace("@", "").trim() || "";

    profileBioInput.value =
        profileBioDisplay?.innerText.trim() || "";
   if (profileCountryInput) {
    profileCountryInput.value = "";
}

supabaseClient.auth.getUser().then(async ({ data: { user } }) => {

    if (!user || !profileCountryInput) return;

    const { data, error } = await supabaseClient
        .from("vybex_profiles")
        .select("country, interests")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Could not load country:", error);
        return;
    }

    profileCountryInput.value = data?.country || "";
const savedInterests = data?.interests || [];

profileInterestInputs.forEach(input => {
    input.checked = savedInterests.includes(input.value);
});
});
   const discoveryCheckbox = document.getElementById(
    "profile-discoverable"
);

if (discoveryCheckbox) {
    discoveryCheckbox.checked = false;

    supabaseClient.auth.getUser().then(async ({ data: { user } }) => {

        if (!user) return;

        const { data, error } = await supabaseClient
            .from("vybex_profiles")
            .select("is_discoverable")
            .eq("id", user.id)
            .maybeSingle();

        if (error) {
            console.error("Could not load discovery preference:", error);
            return;
        }

        discoveryCheckbox.checked = data?.is_discoverable === true;

    });
}

    activateScreen(editProfileScreen);

}

addListener(editProfileButton, "click", openProfileEditor);

addListener(editProfileBack, "click", () => {

    deactivateScreen(editProfileScreen);

});


/* =====================================================
   19. PROFILE PHOTO SELECTION
===================================================== */

addListener(profilePhotoInput, "change", () => {

    const file = profilePhotoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {

        selectedProfilePhoto = reader.result;

        if (editAvatarPreview) {

            editAvatarPreview.style.backgroundImage =
                `url("${selectedProfilePhoto}")`;

            editAvatarPreview.textContent = "";

        }

    };

    reader.readAsDataURL(file);

});


/* =====================================================
   20. SAVE PROFILE
===================================================== */

addListener(saveProfileButton, "click", async () => {

    const name = profileNameInput?.value.trim() || "";

    const username = profileUsernameInput?.value
        .trim()
        .replace(/^@/, "")
        .replace(/\s+/g, "") || "";

    const bio = profileBioInput?.value.trim() || "";
    const country = profileCountryInput?.value.trim() || "";

    const interests = Array.from(profileInterestInputs)
        .filter(input => input.checked)
        .map(input => input.value);

    const discoverable =
        document.getElementById("profile-discoverable")?.checked || false;

    if (!name || !username) {
        alert("Please enter your name and username.");
        return;
    }

    try {

        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) throw userError;

        let photoUrl = "";

        // GET EXISTING PROFILE PHOTO
        if (user) {

            const { data: existingProfile, error: profileError } =
                await supabaseClient
                    .from("vybex_profiles")
                    .select("avatar_url, profile_photo")
                    .eq("id", user.id)
                    .maybeSingle();

            if (profileError) throw profileError;

            photoUrl =
                existingProfile?.avatar_url ||
                existingProfile?.profile_photo ||
                "";
        }

        // GET SELECTED PHOTO
        const photoFile = profilePhotoInput?.files?.[0];

        let photoBlob = null;

        // USE CROPPED/PREVIEW IMAGE WHEN AVAILABLE
        if (
            selectedProfilePhoto &&
            selectedProfilePhoto.startsWith("data:image/")
        ) {

            const response = await fetch(selectedProfilePhoto);

            if (!response.ok) {
                throw new Error("Could not process the selected photo.");
            }

            photoBlob = await response.blob();

        } else if (photoFile) {

            photoBlob = photoFile;

        }

        // UPLOAD PHOTO TO SUPABASE
        if (user && photoBlob) {

            if (photoBlob.size > 2 * 1024 * 1024) {
                throw new Error("Profile photo must not exceed 2 MB.");
            }

            const mimeType = photoBlob.type;

            const extension =
                mimeType === "image/jpeg" ? "jpg" :
                mimeType === "image/png" ? "png" :
                mimeType === "image/webp" ? "webp" :
                mimeType === "image/gif" ? "gif" : "";

            if (!extension) {
                throw new Error("Please use JPG, PNG, WEBP or GIF.");
            }

            const filePath =
                `${user.id}/avatar-${Date.now()}.${extension}`;

            console.log("Uploading VYBEX profile photo:", filePath);

            const { data: uploadedFile, error: uploadError } =
                await supabaseClient.storage
                    .from("vybex-profile-photos")
                    .upload(filePath, photoBlob, {
                        cacheControl: "3600",
                        contentType: mimeType,
                        upsert: false
                    });

            if (uploadError) throw uploadError;

            const { data: publicData } =
                supabaseClient.storage
                    .from("vybex-profile-photos")
                    .getPublicUrl(uploadedFile.path);

            photoUrl = publicData.publicUrl;

            if (!photoUrl) {
                throw new Error("Could not generate the profile photo URL.");
            }

            console.log("Profile photo uploaded successfully:", photoUrl);
        }

        // SAVE PROFILE TO SUPABASE
        if (user) {

            const profileUpdate = {
                id: user.id,
                display_name: name,
                username: username,
                bio: bio,
                country: country,
                interests: interests,
                is_discoverable: discoverable,
                updated_at: new Date().toISOString()
            };

            if (photoUrl) {
                profileUpdate.avatar_url = photoUrl;
            }

            const { error: saveError } = await supabaseClient
                .from("vybex_profiles")
                .upsert(profileUpdate, { onConflict: "id" });

            if (saveError) throw saveError;
        }

        // UPDATE PROFILE DISPLAY
        if (profileNameDisplay) {
            profileNameDisplay.textContent = name;
        }

        if (profileHandleDisplay) {
            profileHandleDisplay.textContent = "@" + username;
        }

        if (profileBioDisplay) {
            profileBioDisplay.textContent = bio;
            profileBioDisplay.style.whiteSpace = "pre-line";
        }

        if (photoUrl) {
            selectedProfilePhoto = photoUrl;
            updateVybexProfilePhoto(photoUrl);
        }

        const profileData = {
            name,
            username,
            bio,
            country,
            photo: photoUrl || selectedProfilePhoto
        };

        // SAVE LOCALLY
        localStorage.setItem(
            "vybexProfile",
            JSON.stringify(profileData)
        );

        if (!user) {
            localStorage.setItem(
                "vybexGuestProfile",
                JSON.stringify(profileData)
            );
        }

        deactivateScreen(editProfileScreen);

        if (user) {
            alert("Your VYBEX profile has been saved to your account!");
        } else {
            alert("Your profile has been saved on this device. Sign in to sync it across devices.");
        }

    } catch (error) {

        console.error("VYBEX profile save error:", error);

        alert("Profile could not be saved: " + error.message);

    }

});



/* =====================================================
   21. LOAD SAVED PROFILE
===================================================== */

async function loadVybexProfile() {

    let profileData = {};

    // Load locally saved profile first
    try {

        const savedProfile = localStorage.getItem("vybexProfile");

        if (savedProfile) {
            profileData = JSON.parse(savedProfile);
        }

    } catch (error) {

        console.error("Local profile loading error:", error);

    }

    // Display locally saved details
    function displayProfile(data) {

        if (profileNameDisplay) {
            profileNameDisplay.textContent = data.name || "";
        }

        if (profileHandleDisplay) {
            profileHandleDisplay.textContent =
                "@" + (data.username || "");
        }

        if (profileBioDisplay) {
            profileBioDisplay.textContent = data.bio || "";
            profileBioDisplay.style.whiteSpace = "pre-line";
        }

        const photo = data.photo || data.avatar_url || data.profile_photo;

        if (photo) {

            selectedProfilePhoto = photo;

            updateVybexProfilePhoto(photo);

            if (editAvatarPreview) {
                editAvatarPreview.style.backgroundImage =
                    `url("${photo}")`;

                editAvatarPreview.textContent = "";
            }

        }

    }

    displayProfile(profileData);

    // Fetch the latest profile from Supabase
    try {

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const user = authData?.user;

        if (!user) return;

        const { data, error } = await supabaseClient
            .from("vybex_profiles")
            .select("display_name, username, bio, avatar_url, profile_photo")
            .eq("id", user.id)
            .maybeSingle();

        if (error) throw error;

        if (!data) return;

        // Supabase profile details
        profileData.name = data.display_name || profileData.name || "";
        profileData.username = data.username || profileData.username || "";
        profileData.bio = data.bio || profileData.bio || "";

        // Prefer the uploaded Supabase photo
        profileData.photo =
            data.avatar_url ||
            data.profile_photo ||
            profileData.photo ||
            "";

        profileData.avatar_url = data.avatar_url || "";
        profileData.profile_photo = data.profile_photo || "";

        localStorage.setItem(
            "vybexProfile",
            JSON.stringify(profileData)
        );

        displayProfile(profileData);

        console.log("VYBEX profile loaded from Supabase.");

    } catch (error) {

        console.error("Supabase profile loading error:", error);

    }

}

loadVybexProfile();



/* =====================================================
   22. OPEN CREATOR PROFILE
===================================================== */

addListener($("#open-creator-profile"), "click", () => {

    showPage("profile");

});


/* =====================================================
   23. PROFILE PHOTO VIEWER
===================================================== */

const photoViewer = $("#photo-viewer");

const openPhotoViewer = $("#open-photo-viewer");
const closePhotoViewer = $("#close-photo-viewer");

const largeProfilePhoto = $("#large-profile-photo");
const largePhotoEdit = $("#large-photo-edit");
const largePhotoInput = $("#large-photo-input");

function openVybexPhotoViewer() {

    let photo = "";

    const savedPhoto = localStorage.getItem("vybexProfile");

    if (savedPhoto) {

        try {
            photo = JSON.parse(savedPhoto).photo || "";
        }

        catch (error) {
            console.error("Photo loading error:", error);
        }

    }

    if (largeProfilePhoto) {

        largeProfilePhoto.style.backgroundImage =
            photo ? `url("${photo}")` : "none";

        largeProfilePhoto.textContent = photo ? "" : "C";

    }

    activateScreen(photoViewer);

}

addListener(openPhotoViewer, "click", openVybexPhotoViewer);

addListener(closePhotoViewer, "click", () => {

    deactivateScreen(photoViewer);

});



/* =====================================================
   24. CHANGE PROFILE PICTURE FROM VIEWER
===================================================== */

addListener(largePhotoEdit, "click", () => {

    largePhotoInput?.click();

});

addListener(largePhotoInput, "change", () => {

    const file = largePhotoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {

        selectedProfilePhoto = reader.result;

        updateVybexProfilePhoto(selectedProfilePhoto);

        if (largeProfilePhoto) {

            largeProfilePhoto.style.backgroundImage =
                `url("${selectedProfilePhoto}")`;

            largeProfilePhoto.textContent = "";

            largeProfilePhoto.style.backgroundSize = "contain";

        }

    };

    reader.readAsDataURL(file);

});


/* =====================================================
   25. SAVE EDITED PROFILE PHOTO
===================================================== */
const photoZoom = document.getElementById("photo-zoom");
function saveZoomedProfilePhoto() {

    if (!selectedProfilePhoto) return;

    const image = new Image();
image.crossOrigin = "anonymous";

    image.onload = function () {

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        context.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
        );

        const croppedPhoto = canvas.toDataURL("image/jpeg", 0.9);

        const savedProfile = JSON.parse(
            localStorage.getItem("vybexProfile") || "{}"
        );

        savedProfile.photo = croppedPhoto;

        localStorage.setItem(
            "vybexProfile",
            JSON.stringify(savedProfile)
        );

        selectedProfilePhoto = croppedPhoto;

        updateVybexProfilePhoto(croppedPhoto);

        deactivateScreen(photoViewer);

        if (photoZoom) photoZoom.value = 1;

        currentPhotoZoom = 1;

        if (largeProfilePhoto) {
            largeProfilePhoto.style.backgroundSize = "contain";
        }

        alert("Profile photo saved!");

    };

    image.onerror = function () {
        alert("Unable to process this profile picture.");
    };

    image.src = selectedProfilePhoto;

}


const savePhotoEdit = document.querySelector("#save-photo-edit");

if (savePhotoEdit) {
    savePhotoEdit.addEventListener("click", () => {

        if (!selectedProfilePhoto) {
            alert("Please select a profile picture first.");
            return;
        }

        saveZoomedProfilePhoto();

    });
}

/* =====================================================
   26. LIVE VYBEX PROFILE STATISTICS
===================================================== */

async function loadVybexProfileStatistics() {

    const postsDisplay = $("#profile-posts-count");
    const followersDisplay = $("#profile-followers-count");
    const followingDisplay = $("#profile-following-count");
    const likesDisplay = $("#profile-likes-count");

    try {

        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;
      

        // Guests see zero until they sign in
        if (!user) {
            if (postsDisplay) postsDisplay.textContent = "0";
            if (followersDisplay) followersDisplay.textContent = "0";
            if (followingDisplay) followingDisplay.textContent = "0";
            if (likesDisplay) likesDisplay.textContent = "0";
            return;
        }

        // Load the user's published videos
        const { data: videos, count: postCount, error: videoError } =
            await supabaseClient
                .from("vybex_videos")
                .select("id", { count: "exact" })
                .eq("owner_id", user.id)
                .eq("status", "published");

        if (videoError) throw videoError;

        // Load followers
        const { count: followersCount, error: followersError } =
            await supabaseClient
                .from("vybex_follows")
                .select("id", { count: "exact", head: true })
                .eq("following_id", user.id);

        if (followersError) throw followersError;

        // Load following
        const { count: followingCount, error: followingError } =
            await supabaseClient
                .from("vybex_follows")
                .select("id", { count: "exact", head: true })
                .eq("follower_id", user.id);

        if (followingError) throw followingError;

        // Count likes received on the user's videos
        let totalLikes = 0;

        const videoIds = (videos || []).map(video => video.id);

        if (videoIds.length > 0) {

            const { count: likesCount, error: likesError } =
                await supabaseClient
                    .from("vybex_likes")
                    .select("id", { count: "exact", head: true })
                    .in("video_id", videoIds);

            if (likesError) throw likesError;

            totalLikes = likesCount || 0;
        }

        // Update the four profile statistics
        if (postsDisplay) {
            postsDisplay.textContent = postCount || 0;
        }

        if (followersDisplay) {
            followersDisplay.textContent = followersCount || 0;
        }

        if (followingDisplay) {
            followingDisplay.textContent = followingCount || 0;
        }

        if (likesDisplay) {
            likesDisplay.textContent = totalLikes;
        }

        console.log("VYBEX profile statistics updated.");

    } catch (error) {

        console.error("VYBEX profile statistics error:", error);

    }

}

// Load statistics when opening the creator profile
addListener($("#open-creator-profile"), "click", () => {
    loadVybexProfileStatistics();
});

// Also load statistics when the script starts
loadVybexProfileStatistics();


/* =====================================================
   VYBEX ENGINE INITIALIZATION
===================================================== */

console.log("--------------------------------");
console.log("VYBEX SOCIAL ENGINE INITIALIZED");
console.log("Navigation: Ready");
console.log("Feed interactions: Ready");
console.log("Camera engine: Ready");
console.log("Profile system: Ready");
console.log("StoryVerse: Temporarily disabled");
console.log("--------------------------------");


/* =====================================
   VYBEX CREATIVE STUDIO MODE CONTROLLER
===================================== */

window.addEventListener("load", function () {

    const cameraButton = document.querySelector(
        '.studio-mode[data-mode="camera"]'
    );

    const aiButton = document.querySelector(
        '.studio-mode[data-mode="ai"]'
    );

    const cameraTools = document.getElementById(
        "studio-camera-tools"
    );

    const aiTools = document.getElementById(
        "studio-ai-tools"
    );

    if (!cameraButton || !aiButton || !cameraTools || !aiTools) {
        console.error("VYBEX Studio: Required elements not found.");
        return;
    }

    function activateStudioMode(mode) {

        const showCamera = mode === "camera";

        cameraTools.style.setProperty(
            "display",
            showCamera ? "block" : "none",
            "important"
        );

        aiTools.style.setProperty(
            "display",
            showCamera ? "none" : "block",
            "important"
        );

        cameraButton.classList.toggle("active", showCamera);
        aiButton.classList.toggle("active", !showCamera);

        console.log("Studio mode:", mode);
    }

    cameraButton.addEventListener("click", function () {
        activateStudioMode("camera");
    });

    aiButton.addEventListener("click", function () {
        activateStudioMode("ai");
    });

    activateStudioMode("camera");

});
alert("VYBEX STUDIO SCRIPT LOADED");
/* =========================================
   VYBEX CREATIVE STUDIO CAMERA ENGINE
========================================= */

let studioCameraStream = null;
let studioCurrentCamera = "environment";

const studioPreviewVideo = document.getElementById(
    "studio-preview-video"
);

const studioPreviewPlaceholder = document.getElementById(
    "studio-preview-placeholder"
);

const studioRecordButton = document.querySelector(
    '[data-studio-tool="record"]'
);

const studioFlipButton = document.querySelector(
    '[data-studio-tool="flip"]'
);


/* START STUDIO CAMERA */

async function startStudioCamera() {

    try {

        if (!navigator.mediaDevices?.getUserMedia) {
            alert("Camera requires HTTPS or localhost.");
            return;
        }

        stopStudioCamera();

        studioCameraStream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    facingMode: {
                        ideal: studioCurrentCamera
                    }
                },

                audio: true

            });

        studioPreviewVideo.srcObject = studioCameraStream;

        studioPreviewVideo.style.display = "block";

        studioPreviewPlaceholder.style.display = "none";

        await studioPreviewVideo.play();

        studioRecordButton.querySelector("span").textContent =
            "Camera On";

        console.log("Creative Studio camera connected.");

    }

    catch (error) {

        console.error("Studio camera error:", error);

        alert("Unable to start studio camera: " + error.message);

    }

}


/* STOP STUDIO CAMERA */

function stopStudioCamera() {

    if (studioCameraStream) {

        studioCameraStream.getTracks().forEach(track => {
            track.stop();
        });

        studioCameraStream = null;

    }

    if (studioPreviewVideo) {
        studioPreviewVideo.srcObject = null;
        studioPreviewVideo.style.display = "none";
    }

    if (studioPreviewPlaceholder) {
        studioPreviewPlaceholder.style.display = "flex";
    }

}


/* START CAMERA BUTTON */

studioRecordButton?.addEventListener("click", () => {

    if (studioCameraStream) {

        stopStudioCamera();

        studioRecordButton.querySelector("span").textContent =
            "Start Camera";

    } else {

        startStudioCamera();

    }

});


/* SWITCH FRONT AND BACK CAMERA */

studioFlipButton?.addEventListener("click", async () => {

    studioCurrentCamera =
        studioCurrentCamera === "environment"
            ? "user"
            : "environment";

    if (studioCameraStream) {
        await startStudioCamera();
    }

});

console.log("Creative Studio camera engine loaded.");
/* =========================================
   VYBEX CREATIVE STUDIO VIDEO RECORDING
========================================= */

let studioMediaRecorder = null;
let studioRecordedChunks = [];
let studioRecordedVideoURL = null;
let studioRecordingTimer = null;
let studioRecordingSeconds = 0;

function updateStudioRecordingTimer() {
    studioRecordingSeconds++;

    const minutes = String(
        Math.floor(studioRecordingSeconds / 60)
    ).padStart(2, "0");

    const seconds = String(
        studioRecordingSeconds % 60
    ).padStart(2, "0");

    studioRecordingStatus.textContent =
        "● RECORDING " + minutes + ":" + seconds;
}
const studioStartRecording = document.getElementById(
    "studio-start-recording"
);

const studioStopRecording = document.getElementById(
    "studio-stop-recording"
);

const studioRecordingStatus = document.getElementById(
    "studio-recording-status"
);


/* START RECORDING */

studioStartRecording?.addEventListener("click", () => {

    if (!studioCameraStream) {
        alert("Start the studio camera first.");
        return;
    }

    if (!window.MediaRecorder) {
        alert("Video recording is not supported in this browser.");
        return;
    }

    try {

        studioRecordedChunks = [];

        let options = {};

        if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")) {
            options.mimeType = "video/webm;codecs=vp8,opus";
        } else if (MediaRecorder.isTypeSupported("video/webm")) {
            options.mimeType = "video/webm";
        }

        studioMediaRecorder = new MediaRecorder(
            studioCameraStream,
            options
        );

        studioMediaRecorder.ondataavailable = event => {
            if (event.data && event.data.size > 0) {
                studioRecordedChunks.push(event.data);
            }
        };

        studioMediaRecorder.onstop = () => {

            const videoBlob = new Blob(
                studioRecordedChunks,
                { type: studioMediaRecorder.mimeType || "video/webm" }
            );

            if (studioRecordedVideoURL) {
                URL.revokeObjectURL(studioRecordedVideoURL);
            }

            studioRecordedVideoURL = URL.createObjectURL(videoBlob);

            studioPreviewVideo.srcObject = null;
            studioPreviewVideo.src = studioRecordedVideoURL;
            studioPreviewVideo.controls = true;
            studioPreviewVideo.style.display = "block";
            studioPreviewVideo.play().catch(() => {});

            studioRecordingStatus.textContent = "Recording ready to save";
            studioRecordingStatus.classList.remove("recording-active");
            clearInterval(studioRecordingTimer);
studioRecordingTimer = null;
studioSaveRecording.style.display = "block";
            studioStartRecording.disabled = false;
            studioStopRecording.disabled = true;

        };

        studioMediaRecorder.start();

        studioRecordingStatus.textContent = "● RECORDING...";
studioRecordingStatus.classList.add("recording-active");
studioRecordingSeconds = 0;

clearInterval(studioRecordingTimer);

studioRecordingTimer = setInterval(
    updateStudioRecordingTimer,
    1000
);
        studioStartRecording.disabled = true;
        studioStopRecording.disabled = false;

    } catch (error) {

        console.error("Recording error:", error);
        alert("Unable to start recording: " + error.message);

    }

});


/* STOP RECORDING */

studioStopRecording?.addEventListener("click", () => {

    if (
        studioMediaRecorder &&
        studioMediaRecorder.state === "recording"
    ) {
        studioMediaRecorder.stop();
    }

});


/* SAVE RECORDED VIDEO */

const studioSaveRecording = document.createElement("button");

studioSaveRecording.id = "studio-save-recording";
studioSaveRecording.textContent = "⬇ SAVE RECORDING";
studioSaveRecording.style.display = "none";

studioRecordingStatus?.insertAdjacentElement(
    "afterend",
    studioSaveRecording
);

studioSaveRecording.addEventListener("click", () => {

    if (!studioRecordedVideoURL) {
        alert("Record a video first.");
        return;
    }

    const downloadLink = document.createElement("a");

    downloadLink.href = studioRecordedVideoURL;
    downloadLink.download = "VYBEX-Studio-Recording.webm";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

});

console.log("VYBEX Studio recording system loaded.");
   
/* =========================================
   VYBEX TIMELINE VIDEO IMPORT ENGINE
========================================= */

const studioVideoInput =
    document.getElementById("studio-import-video");

const studioVideoTrack =
    document.getElementById("studio-video-track");

let studioImportedVideos = [];

studioVideoInput?.addEventListener("change", function () {

    const files = Array.from(this.files || []);

    files.forEach(file => {

        if (!file.type.startsWith("video/")) return;

        const videoURL = URL.createObjectURL(file);

        studioImportedVideos.push({
            name: file.name,
            url: videoURL,
            file: file
        });

        const clip = document.createElement("button");

        clip.className = "studio-timeline-clip";
        clip.textContent = "▶ " + file.name;
        clip.title = "Preview " + file.name;

        clip.addEventListener("click", () => {

            if (!studioPreviewVideo) return;

            studioPreviewVideo.pause();
            studioPreviewVideo.srcObject = null;
            studioPreviewVideo.removeAttribute("src");
            studioPreviewVideo.load();

            studioPreviewVideo.muted = false;
            studioPreviewVideo.volume = 1;
            studioPreviewVideo.controls = true;
            studioPreviewVideo.style.display = "block";

            if (studioPreviewPlaceholder) {
                studioPreviewPlaceholder.style.display = "none";
            }

            studioPreviewVideo.src = videoURL;
            studioPreviewVideo.load();

            studioPreviewVideo.play().catch(error => {
                console.error("Preview playback failed:", error);
                
            });
            
studioPreviewVideo.onloadedmetadata = () => {
    console.log("VIDEO READY");
    console.log("Duration:", studioPreviewVideo.duration);
    console.log("Video size:",
        studioPreviewVideo.videoWidth,
        studioPreviewVideo.videoHeight
    );
};

studioPreviewVideo.onerror = () => {
    console.log("VIDEO ERROR:", studioPreviewVideo.error);
};
        });

        studioVideoTrack.appendChild(clip);

    });

    this.value = "";

    console.log("Imported videos:", studioImportedVideos.length);

});

console.log("VYBEX Timeline Import Engine Ready.");

/* VYBEX VIDEO FORMAT DIAGNOSTIC */

console.log("MP4 support:",
    studioPreviewVideo.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')
);

console.log("WebM support:",
    studioPreviewVideo.canPlayType('video/webm; codecs="vp8, vorbis"')
);

console.log("Media source support:",
    typeof URL.createObjectURL
);

/* =====================================
   VYBEX OPTIONAL ACCOUNT INTERFACE
===================================== */

const vybexAuthScreen =
    document.getElementById("vybex-auth-screen");

const registerForm =
    document.getElementById("vybex-register-form");

const loginForm =
    document.getElementById("vybex-login-form");

const authTitle =
    document.getElementById("auth-title");

const authMessage =
    document.getElementById("auth-message");

const authSwitchButton =
    document.getElementById("auth-switch-button");

const authCloseButton =
    document.getElementById("auth-close-button");


function openVybexAuth() {
    if (vybexAuthScreen) {
        vybexAuthScreen.style.display = "flex";
    }
}

function closeVybexAuth() {
    if (vybexAuthScreen) {
        vybexAuthScreen.style.display = "none";
    }

    if (authMessage) {
        authMessage.textContent = "";
    }
}

function showVybexLogin() {
    registerForm.style.display = "none";
    loginForm.style.display = "block";

    authTitle.textContent = "Welcome Back";
    authSwitchButton.textContent = "New here? Create an account";
}

function showVybexRegister() {
    loginForm.style.display = "none";
    registerForm.style.display = "block";

    authTitle.textContent = "Create your account";
    authSwitchButton.textContent = "Already registered? Sign in";
}

authSwitchButton?.addEventListener("click", () => {
    if (registerForm.style.display !== "none") {
        showVybexLogin();
    } else {
        showVybexRegister();
    }
});

authCloseButton?.addEventListener("click", closeVybexAuth);

console.log("VYBEX Optional Account Interface Ready.");

/* =====================================
   VYBEX ACCOUNT REGISTRATION
===================================== */

registerForm?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username =
        document.getElementById("register-username").value.trim();

    const email =
        document.getElementById("register-email").value.trim();

    const password =
        document.getElementById("register-password").value;

    authMessage.textContent = "Creating your account...";

    try {

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    username: username
                }
            }
        });

        if (error) throw error;

        authMessage.textContent =
            "Account created! Check your email if confirmation is required.";

        registerForm.reset();

    } catch (error) {

        console.error("Registration error:", error);

        authMessage.textContent = error.message;

    }

});

console.log("VYBEX Registration Engine Ready.");

/* =====================================
   VYBEX ACCOUNT LOGIN
===================================== */

loginForm?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email =
        document.getElementById("login-email").value.trim();

    const password =
        document.getElementById("login-password").value;

    authMessage.textContent = "Signing in...";

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) throw error;

        authMessage.textContent = "Welcome back to VYBEX!";

        loginForm.reset();

        closeVybexAuth();

        console.log("VYBEX user signed in:", data.user.id);

    } catch (error) {

        console.error("Login error:", error);

        authMessage.textContent = error.message;

    }

});

console.log("VYBEX Login Engine Ready.");

/* =====================================
   VYBEX PROFILE ACCOUNT BUTTON
===================================== */

const openVybexAccountButton =
    document.getElementById("open-vybex-account");

openVybexAccountButton?.addEventListener("click", () => {
    showVybexRegister();
    openVybexAuth();
});

console.log("VYBEX Profile Account Button Ready.");
/* =====================================
   VYBEX PASSWORD RECOVERY
===================================== */

const forgotPasswordButton =
    document.getElementById("vybex-forgot-password");

forgotPasswordButton?.addEventListener("click", async () => {

    const email = document
        .getElementById("login-email")
        .value.trim();

    if (!email) {
        authMessage.textContent =
            "Enter your email address first.";
        return;
    }

    authMessage.textContent =
        "Sending password recovery email...";

    try {

        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo:
                    "https://clintonaijuka644-svg.github.io/vybex/"
                }
            );

        if (error) throw error;

        authMessage.textContent =
            "Recovery email sent. Check your inbox and spam folder.";

    } catch (error) {

        console.error("Password recovery error:", error);

        authMessage.textContent = error.message;

    }

});

console.log("VYBEX Password Recovery Ready.");
/* =====================================
   VYBEX PASSWORD RESET ENGINE
===================================== */

const vybexResetForm =
    document.getElementById("vybex-reset-password-form");

supabaseClient.auth.onAuthStateChange(
    async (event, session) => {

        if (event === "PASSWORD_RECOVERY") {

            openVybexAuth();

            registerForm.style.display = "none";
            loginForm.style.display = "none";
            vybexResetForm.style.display = "block";

            authTitle.textContent = "Create a New Password";
            authMessage.textContent =
                "Choose a new password for your account.";

        }

    }
);

vybexResetForm?.addEventListener("submit", async function(event) {

    event.preventDefault();

    const newPassword =
        document.getElementById("vybex-new-password").value;

    authMessage.textContent = "Updating password...";

    try {

        const { error } = await supabaseClient.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;

        vybexResetForm.reset();
        vybexResetForm.style.display = "none";

        authMessage.textContent =
            "Password updated successfully. You can now sign in.";

        showVybexLogin();

    } catch (error) {

        console.error("Password reset error:", error);

        authMessage.textContent = error.message;

    }

});

console.log("VYBEX Password Reset Engine Ready.");

/* =====================================
   VYBEX MEMBER IDENTITY ENGINE
===================================== */

const vybexUserStatus =
    document.getElementById("vybex-user-status");

const vybexMemberName =
    document.getElementById("vybex-member-name");

const vybexSignoutButton =
    document.getElementById("vybex-signout-button");

const vybexAccountButton =
    document.getElementById("open-vybex-account");



function updateVybexMember(session) {

    if (!vybexUserStatus || !vybexAccountButton) {
        console.error("VYBEX identity elements not found.");
        return;
    }

    const signedIn = Boolean(session?.user);

    if (!signedIn) {

        vybexUserStatus.style.setProperty("display", "none", "important");
        vybexAccountButton.style.setProperty("display", "block", "important");

        console.log("VYBEX identity: GUEST");

        return;
    }

    const user = session.user;

    const username =
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "VYBEX Member";

    if (vybexMemberName) {
        vybexMemberName.textContent = "Welcome, " + username;
    }

    vybexUserStatus.style.setProperty("display", "block", "important");
    vybexAccountButton.style.setProperty("display", "none", "important");

    console.log("VYBEX identity: SIGNED IN", user.id);
}



/* CHECK CURRENT LOGIN SESSION */

supabaseClient.auth.getSession().then(({ data, error }) => {

    if (error) {
        console.error("VYBEX session check error:", error);
        return;
    }

    updateVybexMember(data.session);

});


/* WATCH LOGIN AND LOGOUT CHANGES */

supabaseClient.auth.onAuthStateChange((event, session) => {

    updateVybexMember(session);

});

console.log("VYBEX Member Identity Engine Ready.");



/* =====================================
   VYBEX SESSION AND PROFILE LOADING
===================================== */

/* Check existing login when VYBEX opens */

async function checkVybexSession() {

    try {

        const result = await supabaseClient.auth.getSession();

        if (result.error) throw result.error;

        const session = result.data.session;

        updateVybexMember(session);

        if (session?.user) {
            await loadVybexCloudProfile(session.user);
        }

    } catch (error) {

        console.error("VYBEX session check error:", error);

    }

}

checkVybexSession();


// Listen for login and logout changes

supabaseClient.auth.onAuthStateChange((event, session) => {

    updateVybexMember(session);

    if (session?.user) {
        loadVybexCloudProfile(session.user);
    }

});



/* =====================================
   VYBEX SIGN OUT
===================================== */

vybexSignoutButton?.addEventListener("click", async () => {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    // Clear the signed-in member's local profile copy
    localStorage.removeItem("vybexProfile");

    // Restore the default guest profile display
    if (profileNameDisplay) {
        profileNameDisplay.textContent = "Clint";
    }

    if (profileHandleDisplay) {
        profileHandleDisplay.textContent = "@VYBEXCreator";
    }

    if (profileBioDisplay) {
        profileBioDisplay.textContent =
            "Creating moments. Sharing vibes. 🌍\nWelcome to my VYBEX world. ✨";
    }

    if (profileNameInput) profileNameInput.value = "";
    if (profileUsernameInput) profileUsernameInput.value = "";
    if (profileBioInput) profileBioInput.value = "";

    updateVybexMember(null);

    alert("You have signed out of VYBEX.");

});

/* =====================================
   VYBEX CLOUD PROFILE LOADING ENGINE
===================================== */

async function loadVybexCloudProfile(user) {

    if (!user) return;

    try {

        const { data, error } = await supabaseClient
            .from("vybex_profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            console.log("No cloud profile found yet.");
            return;
        }

        if (profileNameDisplay) {
            profileNameDisplay.textContent =
                data.display_name || "Clint";
        }

        if (profileHandleDisplay) {
            profileHandleDisplay.textContent =
                "@" + (data.username || "VYBEXCreator");
        }

        if (profileBioDisplay) {
            profileBioDisplay.textContent =
                data.bio || "Welcome to my VYBEX world.";
            profileBioDisplay.style.whiteSpace = "pre-line";
        }

        if (profileNameInput) {
            profileNameInput.value = data.display_name || "";
        }

        if (profileUsernameInput) {
            profileUsernameInput.value = data.username || "";
        }

        if (profileBioInput) {
            profileBioInput.value = data.bio || "";
        }

        console.log("VYBEX cloud profile loaded.");

    } catch (error) {

        console.error("Cloud profile loading error:", error);

    }
}


/* =========================================
   VYBEX FOLLOW SYSTEM
========================================= */


async function setupVybexFollowButton(creatorId, button) {

    button.dataset.following = "false";

    // Attach click listener immediately
    button.addEventListener("click", async () => {

        if (button.disabled) return;

        button.disabled = true;

        try {
            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;

            const user = authData?.user;

            if (!user) {
                alert("Please sign in to follow creators.");
                return;
            }

            if (!creatorId || user.id === creatorId) return;

            const following = button.dataset.following === "true";

            if (following) {

                const { error } = await supabaseClient
                    .from("vybex_follows")
                    .delete()
                    .eq("follower_id", user.id)
                    .eq("following_id", creatorId);

                if (error) throw error;

                button.dataset.following = "false";
                button.textContent = "+ Follow";

            } else {

                const { error } = await supabaseClient
                    .from("vybex_follows")
                    .insert({
                        follower_id: user.id,
                        following_id: creatorId
                    });

                if (error) throw error;

                button.dataset.following = "true";
                button.textContent = "Following";
            }

        } catch (error) {
            console.error("VYBEX follow error:", error);
            alert("Follow failed: " + error.message);
        } finally {
            button.disabled = false;
        }
    });

    // Load existing follow status
    try {
        const { data: authData, error } =
            await supabaseClient.auth.getUser();

        if (error) throw error;

        const user = authData?.user;

        if (!user) return;

        if (!creatorId) return;

        if (user.id === creatorId) {
            button.style.display = "none";
            return;
        }

        const { data, error: followError } = await supabaseClient
            .from("vybex_follows")
            .select("id")
            .eq("follower_id", user.id)
            .eq("following_id", creatorId)
            .maybeSingle();

        if (followError) throw followError;

        button.dataset.following = String(!!data);
        button.textContent = data ? "Following" : "+ Follow";

    } catch (error) {
        console.error("VYBEX follow status error:", error);
    }
}

/* =========================================
   VYBEX LIKE SYSTEM
========================================= */

async function toggleVybexLike(videoId, button, countElement) {

    if (button.disabled) return;

    button.disabled = true;

    try {

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const user = authData?.user;

        if (!user) {
            alert("Please sign in to like videos.");
            return;
        }

        const currentlyLiked = button.dataset.liked === "true";
        let newCount = Number(countElement.textContent) || 0;

        if (currentlyLiked) {

            const { error } = await supabaseClient
                .from("vybex_likes")
                .delete()
                .eq("video_id", videoId)
                .eq("user_id", user.id);

            if (error) throw error;

            newCount = Math.max(0, newCount - 1);

        } else {

            const { error } = await supabaseClient
                .from("vybex_likes")
                .insert({
                    video_id: videoId,
                    user_id: user.id
                });

            if (error) throw error;

            newCount += 1;
        }
button.dataset.liked = String(!currentlyLiked);
button.textContent = currentlyLiked ? "♡" : "♥";
button.setAttribute(
    "aria-label",
    currentlyLiked ? "Like video" : "Unlike video"
);
button.title = currentlyLiked ? "Like" : "Unlike";
        countElement.textContent = String(newCount);

    } catch (error) {

        console.error("VYBEX like error:", error);
        alert("Could not update your like. Please try again.");

    } finally {

        button.disabled = false;

    }
}


/* =========================================
   VYBEX CLOUD VIDEO FEED
========================================= */

async function loadVybexCloudVideos() {

    if (!homeFeed) return;

    try {

        const { data, error } = await supabaseClient
            .from("vybex_videos")
            .select("*")
            .eq("status", "published")
            .order("created_at", { ascending: false });

        
if (error) throw error;

// =====================================
// VYBEX RADAR FEED RANKING
// =====================================

const { data: radarRankings, error: radarError } =
    await supabaseClient.rpc("vybex_radar_rank");

if (radarError) {

    console.error("VYBEX Radar ranking error:", radarError);

} else if (radarRankings && radarRankings.length > 0) {

    const radarOrder = new Map(
        radarRankings.map((item, index) => [
            item.video_id,
            index
        ])
    );

    data.sort((a, b) => {

        const rankA = radarOrder.has(a.id)
            ? radarOrder.get(a.id)
            : Infinity;

        const rankB = radarOrder.has(b.id)
            ? radarOrder.get(b.id)
            : Infinity;

        return rankA - rankB;
    });

    console.log("VYBEX RADAR FEED ORDER:", radarRankings);
homeFeed.dataset.radarStatus = "active";
   const radarBadge = document.createElement("div");
radarBadge.textContent = "🛰️ VYBEX RADAR ACTIVE";
radarBadge.style.cssText =
    "padding:8px;margin:10px;text-align:center;color:#fff;background:#0757c9;border-radius:8px;font-weight:bold;";

homeFeed.prepend(radarBadge);
}

homeFeed.replaceChildren();


        if (!data || data.length === 0) {

            const emptyMessage = document.createElement("div");
            emptyMessage.className = "feed-empty-message";
            emptyMessage.textContent =
                "No videos yet. Be the first to share a vibe!";

            homeFeed.appendChild(emptyMessage);
            return;
        }

        // Retrieve like counts and personal like status
        const videoIds = data.map(video => video.id);

        const { data: likeStats, error: statsError } =
            await supabaseClient.rpc("get_video_like_stats", {
                p_video_ids: videoIds
            });

        if (statsError) {
            console.error("Like statistics error:", statsError);
        }

        const statsMap = new Map(
            (likeStats || []).map(stat => [stat.video_id, stat])
        );
       // VYBEX RADAR VIEWER AUTHENTICATION
const { data: radarAuthData, error: radarAuthError } =
    await supabaseClient.auth.getUser();

if (radarAuthError) {
    console.error("Radar authentication error:", radarAuthError);
}

const radarViewerId = radarAuthData?.user?.id || null;
       alert("Radar viewer: " + (radarViewerId || "NULL"));
console.log("VYBEX RADAR VIEWER:", radarViewerId);
        data.forEach(video => {

            if (!video.video_path) return;

            const videoURL = supabaseClient.storage
                .from("vybex-videos")
                .getPublicUrl(video.video_path)
                .data.publicUrl;

            const card = document.createElement("article");
            card.className = "video-card";

            // Video player
            const background = document.createElement("div");
            background.className = "video-background";

            const player = document.createElement("video");
            player.className = "feed-video";
            player.src = videoURL;
            player.controls = false;
            player.playsInline = true;
player.preload = "metadata";
player.muted = false;
player.volume = 1;
player.loop = true;

background.appendChild(player);
card.appendChild(background);

// VYBEX CUSTOM PLAY / PAUSE CONTROL
const playButton = document.createElement("button");
playButton.className = "vybex-play-button";
playButton.type = "button";
playButton.textContent = "▶";
playButton.setAttribute("aria-label", "Play video");

playButton.addEventListener("click", () => {
if (player.paused) {

    player.muted = false;
    player.volume = 1;

    player.play().then(() => {
    console.log("VYBEX VIDEO PLAYING");
}).catch(error => {
    console.error("VYBEX PLAYBACK ERROR:", error.name, error.message);
    alert("Playback error: " + error.message);
});
    } else {

        player.pause();

    }

});

// VYBEX PLAY BUTTON VISIBILITY

card.classList.add("paused");

player.addEventListener("play", () => {
    card.classList.remove("paused");
});

player.addEventListener("pause", () => {
    card.classList.add("paused");
});

card.appendChild(playButton);

            // AI label
            if (video.source_type === "ai") {

                const aiLabel = document.createElement("span");
                aiLabel.className = "ai-generated-label";
                aiLabel.textContent = "✨ AI GENERATED";

                card.appendChild(aiLabel);
            }

            // Video details
            const details = document.createElement("div");
            details.className = "video-details";

            const creator = document.createElement("div");
            creator.className = "creator-name";
            creator.textContent =
                "@VYBEXCreator";

            const caption = document.createElement("p");
            caption.className = "video-caption";
            caption.textContent =
                video.caption || "Discover something amazing on VYBEX!";

            details.appendChild(creator);
            details.appendChild(caption);
            card.appendChild(details);

            // Like information
            const stat = statsMap.get(video.id);

            const likeCount = document.createElement("span");
            likeCount.className = "video-like-count";
            likeCount.textContent = String(
                Number(stat?.like_count) || 0
            );

            const likeButton = document.createElement("button");
            likeButton.type = "button";
            likeButton.className = "video-like-button";

            const alreadyLiked = stat?.liked_by_me === true;
likeButton.dataset.liked = String(alreadyLiked);
likeButton.textContent = alreadyLiked ? "♥" : "♡";
likeButton.setAttribute("aria-label", "Like video");
likeButton.title = "Like";

            likeButton.addEventListener("click", () => {
                toggleVybexLike(
                    video.id,
                    likeButton,
                    likeCount
                );
            });

            const likeControl = document.createElement("div");
            likeControl.className = "video-like-control";

            likeControl.appendChild(likeButton);
            likeControl.appendChild(likeCount);
            card.appendChild(likeControl);
             
// VYBEX COMMENTS BUTTON
const commentButton = document.createElement("button");
commentButton.type = "button";
commentButton.className = "video-comment-button";
commentButton.textContent = "💬";
commentButton.setAttribute("aria-label", "View comments");
commentButton.title = "Comments";
commentButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();



    openVybexComments(video.id);
});

const commentControl = document.createElement("div");
commentControl.className = "video-comment-control";
commentControl.appendChild(commentButton);

card.appendChild(commentControl);

// VYBEX SAVE VIDEO BUTTON
const saveButton = document.createElement("button");
saveButton.type = "button";
saveButton.className = "video-save-button";
saveButton.textContent = "🔖 Save";

setupVybexSaveButton(video.id, saveButton);

// VYBEX SAVE VIDEO CONTROL
const saveControl = document.createElement("div");
saveControl.className = "video-save-control";

saveControl.appendChild(saveButton);
card.appendChild(saveControl);


// VYBEX CREATOR PROFILE + FOLLOW

const videoCreator = video.vybex_profiles || {};

const creatorControl = document.createElement("div");
creatorControl.className = "video-creator-control";

const avatarWrapper = document.createElement("div");
avatarWrapper.className = "video-creator-avatar-wrapper";

const avatar = document.createElement("img");
avatar.className = "video-creator-avatar";

avatar.src =
    videoCreator.avatar_url ||
    videoCreator.profile_photo ||
    "https://ui-avatars.com/api/?name=VYBEX&background=17233D&color=20D9F5";

avatar.alt = "Creator profile";

avatar.onerror = () => {
    avatar.onerror = null;
    avatar.src =
        "https://ui-avatars.com/api/?name=VYBEX&background=17233D&color=20D9F5";
};

const followButton = document.createElement("button");
followButton.type = "button";
followButton.className = "video-follow-button";
followButton.textContent = "+";
followButton.setAttribute("aria-label", "Follow creator");

avatarWrapper.appendChild(avatar);
avatarWrapper.appendChild(followButton);

creatorControl.appendChild(avatarWrapper);

card.appendChild(creatorControl);

setupVybexFollowButton(video.owner_id, followButton);
           



           // VYBEX RADAR FEEDBACK BUTTONS
const radarFeedback = document.createElement("div");
radarFeedback.className = "vybex-radar-feedback";

const feedbackOptions = [
    { label: "👍", value: "interested", title: "Interested" },
    { label: "👎", value: "not_interested", title: "Not interested" },
    { label: "🚫", value: "not_relevant", title: "Not relevant" }
];

feedbackOptions.forEach(option => {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = option.label;
    button.title = option.title;
    button.className = "vybex-radar-feedback-button";

    button.addEventListener("click", () => {
        submitVybexRadarFeedback(
            video.id,
            option.value,
            button
        );
    });

    radarFeedback.appendChild(button);
});

card.appendChild(radarFeedback);
           
      
radarFeedback.style.position = "absolute";
radarFeedback.style.right = "15px";
radarFeedback.style.top = "100px";
radarFeedback.style.zIndex = "9999";
radarFeedback.style.background = "black";
radarFeedback.style.padding = "10px";


console.log("RADAR TEST:", radarFeedback.children.length);
           console.log("RADAR BUTTONS CREATED:", {
    videoId: video.id,
    buttons: radarFeedback.children.length,
    card: card
});
           
           homeFeed.appendChild(card);
           setupVybexRadarImpression(video.id, card, radarViewerId);
           const videoElement = card.querySelector("video");

setupVybexRadarWatchTracking(
    video.id,
    videoElement,
    radarViewerId
);
           console.log("VYBEX FOLLOW CHECK:", {
    creatorId: video.owner_id,
    button: followButton
});
           
// VYBEX DOUBLE-TAP TO LIKE
const heart = document.createElement("div");
heart.className = "vybex-double-heart";
heart.textContent = "♥";
card.appendChild(heart);

let lastTapTime = 0;

player.addEventListener("click", (event) => {

    // Ignore the lower video controls area
    if (event.offsetY > player.clientHeight - 65) return;

    const now = Date.now();

    if (now - lastTapTime < 320) {

        lastTapTime = 0;

        if (likeButton.dataset.liked !== "true") {
            likeButton.click();
        }

        heart.classList.remove("show-heart");
        void heart.offsetWidth;
        heart.classList.add("show-heart");

    } else {

        lastTapTime = now;

    }

});

// End of video card loop
});

        console.log(
            "VYBEX cloud videos loaded:",
            homeFeed.querySelectorAll(".video-card").length
        );

        if (typeof updateActiveVideo === "function") {
            requestAnimationFrame(updateActiveVideo);
        }

    } catch (error) {

        console.error("VYBEX cloud feed error:", error);

    }

}

/* =========================================
   VYBEX RADAR: IMPRESSION TRACKING
========================================= */

const vybexRadarSeenVideos = new Set();

function setupVybexRadarImpression(videoId, card, viewerId) {

    if (!viewerId || !videoId || !card) return;

    if (vybexRadarSeenVideos.has(videoId)) return;

    if (!("IntersectionObserver" in window)) {
        console.warn("Radar: IntersectionObserver unavailable.");
        return;
    }

    const observer = new IntersectionObserver(async entries => {

        for (const entry of entries) {

            if (!entry.isIntersecting || entry.intersectionRatio < 0.1) {
                continue;
            }

            if (vybexRadarSeenVideos.has(videoId)) {
                observer.disconnect();
                return;
            }

            vybexRadarSeenVideos.add(videoId);
            observer.disconnect();

            try {

                const { error } = await supabaseClient
                    .from("vybex_video_impressions")
                    .insert({
                        video_id: videoId,
                        viewer_id: viewerId
                    });

                if (error) {
                    vybexRadarSeenVideos.delete(videoId);
                    console.error(
                        "VYBEX Radar impression error:",
                        error
                    );
                } else {
                    console.log(
                        "VYBEX RADAR IMPRESSION:",
                        videoId
                    );
                }

            } catch (error) {

                vybexRadarSeenVideos.delete(videoId);

                console.error(
                    "VYBEX Radar tracking error:",
                    error
                );
            }
        }

    }, {
        threshold: [0.1]
    });

    observer.observe(card);
       }
/* =========================================
   VYBEX RADAR: WATCH TRACKING
========================================= */


function setupVybexRadarWatchTracking(videoId, videoElement, viewerId) {

    if (!videoId || !videoElement || !viewerId) return;

    let startTime = null;
    let totalWatchTime = 0;
    let isWatching = false;
    let isSaving = false;

    function stopWatching() {
        if (!isWatching) return;

        totalWatchTime += Date.now() - startTime;
        startTime = null;
        isWatching = false;
    }

    async function saveWatchEvent(completed, skipped) {

        if (isSaving || totalWatchTime <= 0) return;

        isSaving = true;

        const duration = totalWatchTime;
        totalWatchTime = 0;

        try {

            const { error } = await supabaseClient
                .from("vybex_video_watch_events")
                .insert({
                    video_id: videoId,
                    viewer_id: viewerId,
                    watch_duration_ms: duration,
                    completed: completed,
                    skipped: skipped
                });

            if (error) throw error;

            console.log("VYBEX RADAR WATCH:", {
                videoId,
                duration,
                completed,
                skipped
            });

        } catch (error) {

            totalWatchTime += duration;

            console.error("VYBEX Radar watch error:", error);

        } finally {
            isSaving = false;
        }
    }

    function startWatching() {
        if (isWatching) return;

        startTime = Date.now();
        isWatching = true;
    }

    videoElement.addEventListener("playing", startWatching);

    videoElement.addEventListener("pause", () => {
        stopWatching();
        saveWatchEvent(false, false);
    });

    videoElement.addEventListener("ended", () => {
        stopWatching();
        saveWatchEvent(true, false);
    });

    videoElement.addEventListener("waiting", stopWatching);
    videoElement.addEventListener("stalled", stopWatching);

    videoElement.addEventListener("seeking", stopWatching);

    videoElement.addEventListener("seeked", () => {
        if (!videoElement.paused && !videoElement.ended) {
            startWatching();
        }
    });
}


/* =========================================
   VYBEX RADAR: VIEWER FEEDBACK
========================================= */

async function submitVybexRadarFeedback(videoId, feedback, button) {

    if (!videoId || !feedback) return;

    const validFeedback = [
        "interested",
        "not_interested",
        "not_relevant"
    ];

    if (!validFeedback.includes(feedback)) return;

    if (button) button.disabled = true;

    try {

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const user = authData?.user;

        if (!user) {
            alert("Please sign in to give feedback.");
            return;
        }

        const { error } = await supabaseClient
            .from("vybex_radar_feedback")
            .insert({
                video_id: videoId,
                viewer_id: user.id,
                feedback: feedback
            });

        if (error) throw error;

        console.log("VYBEX RADAR FEEDBACK:", {
            videoId,
            feedback
        });

        if (button) {
            button.textContent = "✓ Submitted";
        }

    } catch (error) {

        console.error("VYBEX Radar feedback error:", error);
        alert("Feedback could not be submitted. Please try again.");

    } finally {

        if (button) button.disabled = false;
    }
}
/* =========================================
   VYBEX COMMENTS SYSTEM
========================================= */

async function openVybexComments(videoId) {

    let panel = document.getElementById("vybex-comments-panel");

    if (!panel) {

        panel = document.createElement("div");
        panel.id = "vybex-comments-panel";
        panel.className = "vybex-comments-panel";

        panel.innerHTML = `
            <div class="comments-header">
                <h3>VYBEX Comments</h3>
                <button type="button" id="close-vybex-comments">✕</button>
            </div>

            <div id="vybex-comments-list" class="comments-list">
                Loading comments...
            </div>

            <form id="vybex-comment-form" class="comments-form">
                <textarea
                    id="vybex-comment-input"
                    maxlength="1000"
                    placeholder="Share your thoughts..."
                    required
                ></textarea>
                <button type="submit">Post</button>
            </form>
        `;

        document.body.appendChild(panel);

        panel.querySelector("#close-vybex-comments")
            .addEventListener("click", () => {
                panel.classList.remove("open");
            });

        panel.querySelector("#vybex-comment-form")
            .addEventListener("submit", async (event) => {

                event.preventDefault();

                const input = panel.querySelector("#vybex-comment-input");
                const content = input.value.trim();

                if (!content) return;

                const { data: authData } =
                    await supabaseClient.auth.getUser();

                const user = authData?.user;

                if (!user) {
                    alert("Please sign in to comment.");
                    return;
                }

                const postButton = panel.querySelector(
                    ".comments-form button"
                );

                postButton.disabled = true;

                try {

                    const { error } = await supabaseClient
                        .from("vybex_comments")
                        .insert({
                            video_id: panel.dataset.videoId,
                            user_id: user.id,
                            content: content
                        });

                    if (error) throw error;

                    input.value = "";
                    await loadVybexComments(panel.dataset.videoId);

                } catch (error) {

                    console.error("VYBEX comment error:", error);
                    alert("Could not post your comment. Please try again.");

                } finally {

                    postButton.disabled = false;

                }

            });
    }

    panel.dataset.videoId = videoId;
panel.classList.add("open");

await loadVybexComments(videoId);
}

/* LOAD COMMENTS */


async function loadVybexComments(videoId) {

    const list = document.getElementById("vybex-comments-list");
    if (!list) return;

    list.textContent = "Loading comments...";

    try {

        const { data, error } = await supabaseClient
            .from("vybex_comments")
            .select("id, user_id, content, created_at, parent_id")
            .eq("video_id", videoId)
            .order("created_at", { ascending: true });

        if (error) throw error;

        const { data: authData } =
            await supabaseClient.auth.getUser();

        const currentUser = authData?.user;

        list.replaceChildren();

        if (!data || data.length === 0) {
            list.textContent =
                "No comments yet. Start the conversation!";
            return;
        }

// LOAD COMMENT AUTHORS' PROFILES
const commentProfiles = {};

try {
    const userIds = [
        ...new Set(data.map(comment => comment.user_id).filter(Boolean))
    ];

    if (userIds.length > 0) {

        const { data: profiles, error: profileError } =
            await supabaseClient
                .from("vybex_profiles")
                .select("id, username, display_name, avatar_url, profile_photo")
                .in("id", userIds);

        if (profileError) throw profileError;

        if (profiles) {
            profiles.forEach(profile => {
                commentProfiles[profile.id] = profile;
            });
        }
    }

} catch (profileError) {
    console.warn("Could not load comment profiles:", profileError);
}
        // CREATE COMMENT OR REPLY
function createCommentItem(comment, isReply = false) {

    const item = document.createElement("div");

    item.className = isReply
        ? "vybex-comment-item vybex-reply-item"
        : "vybex-comment-item";

    const profile = commentProfiles[comment.user_id];

    const username =
        profile?.username ||
        profile?.display_name ||
        "VYBEX Member";

    const authorRow = document.createElement("div");

    Object.assign(authorRow.style, {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginBottom: "3px"
    });

    // PROFILE PHOTO
    const avatar = document.createElement("img");

    avatar.src =
        profile?.avatar_url ||
        profile?.profile_photo ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=17243b&color=ffffff`;

    avatar.alt = username;

    Object.assign(avatar.style, {
        width: "27px",
        height: "27px",
        borderRadius: "50%",
        objectFit: "cover",
        flexShrink: "0"
    });

    avatar.onerror = () => {
        avatar.onerror = null;
        avatar.src =
            "https://ui-avatars.com/api/?name=VYBEX&background=17243b&color=ffffff";
    };

    // USERNAME
    const author = document.createElement("strong");

    author.textContent =
        comment.user_id === currentUser?.id
            ? username + " (You)"
            : username;

    author.style.fontSize = "12px";

    authorRow.appendChild(avatar);
    authorRow.appendChild(author);

    // COMMENT TEXT
    const message = document.createElement("p");
    message.textContent = comment.content;

    item.appendChild(authorRow);
    item.appendChild(message);

    return item;
}

        // GET MAIN COMMENTS
        const mainComments = data.filter(
            comment => !comment.parent_id
        );

        mainComments.forEach(comment => {

            const item = createCommentItem(comment);

            // REPLY BUTTON
            const replyButton =
                document.createElement("button");

            replyButton.type = "button";
            replyButton.textContent = "↳ Reply";
            item.appendChild(replyButton);

            // REPLY AREA
            const replyArea =
                document.createElement("div");

            replyArea.className = "vybex-reply-area";
            replyArea.style.display = "none";

            const replyInput =
                document.createElement("input");

            replyInput.type = "text";
            replyInput.placeholder = "Write a reply...";

            const sendReply =
                document.createElement("button");

            sendReply.type = "button";
            sendReply.textContent = "Post Reply";

            replyArea.appendChild(replyInput);
            replyArea.appendChild(sendReply);

            replyButton.addEventListener("click", () => {

                if (!currentUser) {
                    alert("Please sign in to reply.");
                    return;
                }

                replyArea.style.display =
                    replyArea.style.display === "none"
                        ? "block"
                        : "none";

                if (replyArea.style.display === "block") {
                    replyInput.focus();
                }
            });

            // SAVE REPLY
            sendReply.addEventListener("click", async () => {

                const content = replyInput.value.trim();

                if (!content) {
                    alert("Write a reply first.");
                    return;
                }

                if (!currentUser) {
                    alert("Please sign in to reply.");
                    return;
                }

                sendReply.disabled = true;

                try {

                    const { error } = await supabaseClient
                        .from("vybex_comments")
                        .insert({
                            video_id: videoId,
                            user_id: currentUser.id,
                            content: content,
                            parent_id: comment.id
                        });

                    if (error) throw error;

                    await loadVybexComments(videoId);

                } catch (error) {

                    console.error("VYBEX reply error:", error);
                    alert("Could not post reply: " + error.message);

                } finally {

                    sendReply.disabled = false;

                }
            });

            item.appendChild(replyArea);

            // REPLIES CONTAINER
            const repliesContainer =
                document.createElement("div");

            repliesContainer.className = "vybex-replies-container";

            // HIDE / SHOW REPLIES ARROW
            const replies = data.filter(
                reply => reply.parent_id === comment.id
            );

            const toggleReplies =
                document.createElement("button");

            toggleReplies.type = "button";
            toggleReplies.className = "vybex-replies-toggle";
            toggleReplies.textContent =
                replies.length ? `⌄ ${replies.length} replies` : "⌄ No replies";

            toggleReplies.addEventListener("click", () => {

                const isHidden =
                    repliesContainer.style.display === "none";

                repliesContainer.style.display =
                    isHidden ? "block" : "none";

                toggleReplies.textContent =
                    `${isHidden ? "⌄" : "›"} ${replies.length} replies`;
            });

            
            // DISPLAY REPLIES
            replies.forEach(reply => {

                const replyItem =
                    createCommentItem(reply, true);

                repliesContainer.appendChild(replyItem);

            });

            // HIDE REPLIES BY DEFAULT
            repliesContainer.style.display = "none";

            item.appendChild(toggleReplies);
            item.appendChild(repliesContainer);

            list.appendChild(item);

        });

    } catch (error) {

        console.error("VYBEX comments loading error:", error);
        list.textContent =
            "Could not load comments. Please try again.";

    }
}

            


        
/* =====================================
   VYBEX SAVE VIDEO SYSTEM
===================================== */

async function setupVybexSaveButton(videoId, button) {

    button.dataset.saved = "false";

    // CHECK EXISTING SAVE STATUS
    async function checkSavedStatus() {

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        const user = authData?.user;

        if (!user) return;

        const { data, error } = await supabaseClient
            .from("vybex_saved_videos")
            .select("id")
            .eq("user_id", user.id)
            .eq("video_id", videoId)
            .maybeSingle();

        if (error) throw error;

        button.dataset.saved = String(!!data);
        button.textContent = data ? "🔖 Saved" : "🔖 Save";
    }

    try {
        await checkSavedStatus();
    } catch (error) {
        console.error("VYBEX save status error:", error);
    }

    // SAVE OR REMOVE VIDEO
    button.addEventListener("click", async (event) => {

        event.stopPropagation();

        if (button.disabled) return;

        button.disabled = true;

        try {

            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;

            const user = authData?.user;

            if (!user) {
                alert("Please sign in to save videos.");
                return;
            }

            const saved = button.dataset.saved === "true";

            if (saved) {

                const { error } = await supabaseClient
                    .from("vybex_saved_videos")
                    .delete()
                    .eq("user_id", user.id)
                    .eq("video_id", videoId);

                if (error) throw error;

                button.dataset.saved = "false";
                button.textContent = "🔖 Save";

            } else {

                const { error } = await supabaseClient
                    .from("vybex_saved_videos")
                    .insert({
                        user_id: user.id,
                        video_id: videoId
                    });

                if (error) throw error;

                button.dataset.saved = "true";
                button.textContent = "🔖 Saved";
            }

        } catch (error) {

            console.error("VYBEX save error:", error);
            alert("Could not save video: " + error.message);

        } finally {

            button.disabled = false;

        }
    });
           }
   
loadVybexCloudVideos();

/* VYBEX SMART VIDEO PLAYBACK WITH SOUND MEMORY */
let soundEnabled = true;

function updateActiveVideo() {

    if (!homeFeed) return;

    const videos = homeFeed.querySelectorAll(".feed-video");

    const feedRect = homeFeed.getBoundingClientRect();
    const feedCenter = feedRect.top + feedRect.height / 2;

    let activeVideo = null;
    let closestDistance = Infinity;

    videos.forEach(video => {

        const card = video.closest(".video-card");
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const videoCenter = rect.top + rect.height / 2;
        const distance = Math.abs(feedCenter - videoCenter);

        if (distance < closestDistance) {
            closestDistance = distance;
            activeVideo = video;
        }

    });

    videos.forEach(video => {

        if (video === activeVideo) {

            video.muted = !soundEnabled;
            video.playsInline = true;
            video.setAttribute("playsinline", "");

            if (video.paused) {
                video.play().catch(error => {
                    console.log("VYBEX playback:", error);
                });
            }

        } else {

            video.pause();

        }

    });

}

function enableVybexSound() {

    soundEnabled = true;
    localStorage.setItem("vybexSoundEnabled", "true");

    const videos = homeFeed.querySelectorAll(".feed-video");

    const feedRect = homeFeed.getBoundingClientRect();
    const feedCenter = feedRect.top + feedRect.height / 2;

    let activeVideo = null;
    let closestDistance = Infinity;

    videos.forEach(video => {

        const card = video.closest(".video-card");
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const distance = Math.abs(
            feedCenter - (rect.top + rect.height / 2)
        );

        if (distance < closestDistance) {
            closestDistance = distance;
            activeVideo = video;
        }

    });

    videos.forEach(video => {

        if (video === activeVideo) {

            video.muted = false;
            video.defaultMuted = false;
            video.removeAttribute("muted");

            video.play().catch(error => {
                console.log("Sound playback blocked:", error);
            });

        } else {

            video.pause();

        }

    });

} 
// Automatically manage video playback while scrolling
if (homeFeed) {
    homeFeed.addEventListener("scroll", updateActiveVideo);
}

window.addEventListener("resize", updateActiveVideo);

// Start the correct video when the page loads
document.addEventListener("DOMContentLoaded", updateActiveVideo);
/* =======
==================================
   VYBEX AI VIDEO GENERATION AND PUBLISHING
========================================= */

(() => {

    const FUNCTION_URL =
        "https://dtiwbbnulvguhmqddwfz.supabase.co/functions/v1/hyper-service";

    const aiCreateButton = document.querySelector(
        '.studio-mode[data-mode="ai"]'
    );

    const aiToolsPanel = document.getElementById(
        "studio-ai-tools"
    );

    const textVideoButton = document.querySelector(
        '[data-studio-tool="text-video"]'
    );

    let generating = false;

    // Open AI Tools
    aiCreateButton?.addEventListener("click", () => {
        if (aiToolsPanel) {
            aiToolsPanel.style.display = "block";
        }
    });

    async function callVybexFunction(payload, token) {

        const response = await fetch(FUNCTION_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
                "apikey": VYBEX_SUPABASE_KEY
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || JSON.stringify(result)
            );
        }

        return result;
    }

    function findVideoId(data) {

        if (!data || typeof data !== "object") return null;

        for (const key of ["video_id", "task_id", "id"]) {
            if (typeof data[key] === "string") {
                return data[key];
            }
        }

        for (const value of Object.values(data)) {
            if (value && typeof value === "object") {
                const found = findVideoId(value);
                if (found) return found;
            }
        }

        return null;
    }

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function checkAndPublish(videoId, token, userId, caption) {

        for (let attempt = 0; attempt < 120; attempt++) {

            await wait(10000);

            const status = await callVybexFunction({
                action: "check",
                video_id: videoId
            }, token);

            console.log("VYBEX video status:", status);

            const currentStatus =
                String(status.status || "").toLowerCase();

            if (
                currentStatus === "failed" ||
                currentStatus === "error"
            ) {
                throw new Error("Agnes could not complete this video.");
            }

            if (currentStatus === "completed") {

                const videoURL = status.video_url;

                if (!videoURL) {
                    throw new Error(
                        "Video completed, but Agnes returned no video URL."
                    );
                }

                const videoResponse = await fetch(videoURL);

                if (!videoResponse.ok) {
                    throw new Error("Could not retrieve the completed video.");
                }

                const videoBlob = await videoResponse.blob();

                const filePath =
                    `${userId}/ai-${Date.now()}.mp4`;

                const { error: uploadError } =
                    await supabaseClient.storage
                        .from("vybex-videos")
                        .upload(filePath, videoBlob, {
                            contentType: "video/mp4",
                            upsert: false
                        });

                if (uploadError) throw uploadError;

                const { error: insertError } =
                    await supabaseClient
                        .from("vybex_videos")
                        .insert({
                            owner_id: userId,
                            caption: caption,
                            video_path: filePath,
                            source_type: "ai",
                            status: "published"
                        });

                if (insertError) throw insertError;

                alert(
                    "Your AI video is published on the VYBEX homepage!"
                );

                return;
            }

        }

        throw new Error(
            "Video is taking longer than expected. Check again later."
        );
    }

    // Text to Video
    textVideoButton?.addEventListener("click", async () => {

        if (generating) return;

        const prompt = window.prompt(
            "Describe the video you want to create:"
        );

        if (!prompt || !prompt.trim()) return;

        generating = true;
        textVideoButton.disabled = true;

        try {

            const { data, error } =
                await supabaseClient.auth.getSession();

            if (error) throw error;

            const session = data.session;

            if (!session) {
                throw new Error("Please sign in first.");
            }

            const token = session.access_token;
            const userId = session.user.id;

            alert("Submitting your video request to Agnes...");

            const result = await callVybexFunction({
                action: "create",
                prompt: prompt.trim()
            }, token);

            console.log("Agnes creation response:", result);

            const videoId = findVideoId(result);

            if (!videoId) {
                console.log("Full Agnes response:", result);
                throw new Error(
                    "Agnes did not return a recognizable video task ID."
                );
            }

            alert(
                "Video request accepted. VYBEX will check its progress."
            );

            await checkAndPublish(
                videoId,
                token,
                userId,
                prompt.trim()
            );

        } catch (error) {

            console.error("VYBEX AI error:", error);

            alert(
                error.message || "Video generation failed."
            );

        } finally {

            generating = false;
            textVideoButton.disabled = false;

        }

    });

})();
/* =========================================
   VYBEX EXPLORE - TOPICS AND VIDEO DISCOVERY
========================================= */

(() => {

    const searchInput = document.getElementById(
        "explore-search-input"
    );

    const topicButtons = document.querySelectorAll(
        ".trending-topics button"
    );

    const videoGrid = document.querySelector(
        ".explore-video-grid"
    );

    if (!searchInput || !videoGrid) return;

    // Load published videos from Supabase
    async function discoverVideos(searchTerm = "") {

        videoGrid.replaceChildren();

        const loading = document.createElement("p");
        loading.textContent = "Discovering videos...";
        videoGrid.appendChild(loading);

        try {


let query = supabaseClient
    .from("vybex_videos")
    .select("id, caption, video_path, source_type, owner_id")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(24);



if (searchTerm.trim()) {
    query = query.ilike(
        "caption",
        `%${searchTerm.trim()}%`
    );
}


            const { data, error } = await query;

if (error) throw error;



videoGrid.replaceChildren();

            if (!data || data.length === 0) {
                const empty = document.createElement("p");
                empty.textContent = "No matching videos found yet.";
                videoGrid.appendChild(empty);
                return;
            }
           
// FETCH CREATOR PROFILES FOR THESE VIDEOS

const ownerIds = [
    ...new Set(data.map(video => video.owner_id).filter(Boolean))
];

const { data: creatorProfiles, error: profileError } =
    await supabaseClient
        .from("vybex_profiles")
        .select("id, display_name, username, avatar_url, profile_photo")
        .in("id", ownerIds);

if (profileError) {
    console.error("Creator profile loading error:", profileError);
}

const creatorMap = {};

(creatorProfiles || []).forEach(profile => {
    creatorMap[profile.id] = profile;
});
           

            data.forEach(video => {

    // Attach this video's creator profile
    video.vybex_profiles = creatorMap[video.owner_id] || {};

    const card = document.createElement("div");
                card.className = "explore-video";

                const player = document.createElement("video");
                player.src = supabaseClient.storage
                    .from("vybex-videos")
                    .getPublicUrl(video.video_path)
                    .data.publicUrl;
player.controls = true;
player.muted = false;
player.volume = 1;
player.playsInline = true;
player.preload = "metadata";
player.loop = true;

                const caption = document.createElement("p");
                caption.textContent =
                    video.caption || "Discover this VYBEX video";

                card.appendChild(player);

                if (video.source_type === "ai") {
                    const label = document.createElement("small");
                    label.textContent = "✨ AI GENERATED";
                    card.appendChild(label);
                }

                card.appendChild(caption);
                videoGrid.appendChild(card);

            });

        } catch (error) {

            console.error("VYBEX Explore error:", error);

            videoGrid.replaceChildren();

            const message = document.createElement("p");
            message.textContent =
                "Unable to load videos. Please try again.";

            videoGrid.appendChild(message);

        }
    }

    // Search videos
    let searchTimer;

    searchInput.addEventListener("input", () => {

        clearTimeout(searchTimer);

        searchTimer = setTimeout(() => {
            discoverVideos(searchInput.value);
        }, 400);

    });

    // Trending topic buttons
    topicButtons.forEach(button => {

        button.addEventListener("click", () => {

            const topic = button.dataset.topic;

            searchInput.value = topic;
            discoverVideos(topic);

        });

    });

    // Initial video discovery
    discoverVideos();

})();
   
/* =================================
   VYBEX UNIVERSAL SEARCH NAVIGATION
================================= */

(() => {
    const universalCard = document.querySelector(
        '[data-explore-category="universal"]'
    );

    const exploreScreen = document.getElementById("explore-screen");
    const searchScreen = document.getElementById("universal-search-screen");
    const backButton = document.getElementById("close-universal-search");
    const searchInput = document.getElementById("universal-search-input");

    if (!universalCard || !exploreScreen || !searchScreen || !backButton) {
        return;
    }

    universalCard.addEventListener("click", () => {
        exploreScreen.style.display = "none";
        searchScreen.style.display = "block";
        searchInput?.focus();
    });

    backButton.addEventListener("click", () => {
        searchScreen.style.display = "none";
        exploreScreen.style.display = "";
    });
})();
/* =================================
   VYBEX UNIVERSAL SEARCH ENGINE
================================= */

(() => {
    const searchInput = document.getElementById(
        "universal-search-input"
    );

    const searchButton = document.getElementById(
        "universal-search-button"
    );

    const resultsContainer = document.getElementById(
        "universal-search-results"
    );

    if (!searchInput || !searchButton || !resultsContainer) return;

    const SEARCH_URL =
        "https://dtiwbbnulvguhmqddwfz.supabase.co/functions/v1/smooth-function";

    async function performUniversalSearch() {
        const query = searchInput.value.trim();

        if (!query) {
            resultsContainer.textContent = "Enter something to search.";
            return;
        }

        searchButton.disabled = true;
        searchButton.textContent = "Searching...";
        resultsContainer.textContent = "Discovering information...";

        try {
            const response = await fetch(SEARCH_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": VYBEX_SUPABASE_KEY
                },
                body: JSON.stringify({ query })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Search failed.");
            }

            resultsContainer.replaceChildren();

            if (!data.results || data.results.length === 0) {
                resultsContainer.textContent = "No results found.";
                return;
            }

            const heading = document.createElement("h3");
            heading.textContent = `Results for "${query}"`;
            resultsContainer.appendChild(heading);

            data.results.forEach(result => {
                const card = document.createElement("article");
                card.className = "universal-result-card";

                const title = document.createElement("h3");
                const link = document.createElement("a");

                link.textContent = result.title;
                link.href = result.url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                title.appendChild(link);

                const summary = document.createElement("p");
                summary.textContent = result.summary;

                const source = document.createElement("small");
                source.textContent = `Source: ${result.source}`;

                card.append(title, summary, source);
                resultsContainer.appendChild(card);
            });

        } catch (error) {
            console.error("VYBEX Search:", error);
            resultsContainer.textContent =
                error.message || "Unable to search. Try again.";
        } finally {
            searchButton.disabled = false;
            searchButton.textContent = "Search";
        }
    }

    searchButton.addEventListener("click", performUniversalSearch);

let liveSearchTimer;

searchInput.addEventListener("input", () => {
    clearTimeout(liveSearchTimer);

    const query = searchInput.value.trim();

    if (query.length < 2) return;

    liveSearchTimer = setTimeout(() => {
        performUniversalSearch();
    }, 700);
});
    searchInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            performUniversalSearch();
        }
    });
   })();
/* =================================
   VYBEX LIVE SEARCH SUGGESTIONS
================================= */
(() => {
    const input = document.getElementById("universal-search-input");
    const results = document.getElementById("live-search-suggestions");
    const button = document.getElementById("universal-search-button");

    if (!input || !results || !button) return;

    let timer;
    let requestNumber = 0;

    input.addEventListener("input", () => {
        clearTimeout(timer);

        const query = input.value.trim();
        const currentRequest = ++requestNumber;

        if (query.length < 2) {
            results.innerHTML =
                "<p>Type at least 2 letters to discover suggestions.</p>";
            return;
        }

        results.innerHTML = "<p>Looking for suggestions...</p>";

        timer = setTimeout(async () => {
            try {
                const response = await fetch(
                    "https://dtiwbbnulvguhmqddwfz.supabase.co/functions/v1/smooth-function",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "apikey": VYBEX_SUPABASE_KEY
                        },
                        body: JSON.stringify({ query })
                    }
                );

                const data = await response.json();

                if (currentRequest !== requestNumber) return;
                if (!response.ok) throw new Error("Search failed");

                results.replaceChildren();

                const heading = document.createElement("h3");
                heading.textContent = "Search suggestions";
                results.appendChild(heading);

                const uniqueTitles = [
                    ...new Set((data.results || []).map(item => item.title))
                ].slice(0, 8);

                if (!uniqueTitles.length) {
                    results.textContent = "No suggestions found.";
                    return;
                }

                uniqueTitles.forEach(titleText => {
                    const suggestion = document.createElement("button");
                    suggestion.type = "button";
                    suggestion.className = "live-search-suggestion";
                    suggestion.textContent = "🔎 " + titleText;

                    suggestion.addEventListener("click", () => {
                        input.value = titleText;
                        button.click();
                    });

                    results.appendChild(suggestion);
                });

            } catch (error) {
                if (currentRequest === requestNumber) {
                    results.textContent =
                        "Suggestions unavailable. You can still tap Search.";
                }
            }
        }, 450);
    });
})();
               
/* =================================
   VYBEX AI KNOWLEDGE NAVIGATION
================================= */
(() => {
    const knowledgeCard = document.querySelector(
        '[data-explore-category="knowledge"]'
    );

    const exploreScreen = document.getElementById("explore-screen");
    const knowledgeScreen = document.getElementById("ai-knowledge-screen");
    const backButton = document.getElementById("close-ai-knowledge");

    if (!knowledgeCard || !exploreScreen || !knowledgeScreen || !backButton) {
        return;
    }

    knowledgeCard.addEventListener("click", () => {
        exploreScreen.style.display = "none";
        knowledgeScreen.style.display = "block";
    });

    backButton.addEventListener("click", () => {
        knowledgeScreen.style.display = "none";
        exploreScreen.style.display = "";
    });
})();
/* =====================================
   VYBEX AI KNOWLEDGE CHAT CONNECTION
===================================== */
(() => {
    const input = document.getElementById("ai-knowledge-input");
    const sendButton = document.getElementById("ai-knowledge-send");
    const messages = document.getElementById("ai-knowledge-messages");

    if (!input || !sendButton || !messages) return;

    const AI_URL =
        "https://dtiwbbnulvguhmqddwfz.supabase.co/functions/v1/vybex-ai-knowledge";

    let previousInteractionId = null;
    let isSending = false;

    function addMessage(text, className) {
        const message = document.createElement("div");
        message.className = className;
        message.textContent = text;
        messages.appendChild(message);
        messages.scrollTop = messages.scrollHeight;
        return message;
    }

    async function sendMessage() {
        const message = input.value.trim();

        if (!message || isSending) return;
       document.querySelector(".ai-knowledge-welcome")?.remove();

        isSending = true;
        sendButton.disabled = true;

        addMessage(message, "ai-user-message");
        input.value = "";

        const loading = addMessage("VYBEX AI is thinking...", "ai-message");

        try {
            const response = await fetch(AI_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": VYBEX_SUPABASE_KEY
                },
                body: JSON.stringify({
                    message,
                    previousInteractionId
                })
            });

            const data = await response.json();

            loading.remove();

            if (!response.ok) {
                throw new Error(data.error || "AI request failed.");
            }

            if (data.interactionId) {
                previousInteractionId = data.interactionId;
            }

            addMessage(data.reply, "ai-message");

        } catch (error) {
            loading.remove();
            addMessage(
                error.message || "Unable to connect to VYBEX AI.",
                "ai-message"
            );
            console.error("VYBEX AI:", error);

        } finally {
            isSending = false;
            sendButton.disabled = false;
            input.focus();
        }
    }

    sendButton.addEventListener("click", sendMessage);

    input.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    });
})();
   
/* =================================
   VYBEX SPLASH SCREEN CONTROLLER
================================= */

function startVybexSplash() {
    const splash = document.getElementById("vybex-splash-screen");

    if (!splash) return;

    setTimeout(() => {
        splash.classList.add("hide-splash");

        setTimeout(() => {
            splash.style.display = "none";
        }, 700);

    }, 1400);
}

if (document.readyState === "complete") {
    startVybexSplash();
} else {
    window.addEventListener("load", startVybexSplash, {
        once: true
    });
}/* VYBEX IMMERSIVE AUTO-HIDE DISABLED */

document.body.classList.remove("video-immersive");


/* =========================================
   27. VYBEX PROFILE VIDEO GALLERY
========================================= */

async function loadVybexProfileVideos() {

    const gallery = document.getElementById("profile-video-grid");

    if (!gallery) {
        console.error("Profile video grid not found.");
        return;
    }

    gallery.textContent = "Checking VYBEX account...";

    try {

        console.log("Gallery loader started.");

        const {
    data: { session },
    error: authError
} = await supabaseClient.auth.getSession();

if (authError) throw authError;

const user = session?.user;

if (!user) {
    gallery.textContent = "Please sign in to view your videos.";
    return;
}

        gallery.textContent = "Fetching your published videos...";

        const { data: videos, error } = await supabaseClient
            .from("vybex_videos")
            .select("id, caption, video_path, source_type")
            .eq("owner_id", user.id)
            .eq("status", "published")
            .order("created_at", { ascending: false });

        if (error) throw error;

        gallery.replaceChildren();

        if (!videos || videos.length === 0) {
            gallery.textContent = "No published videos found.";
            return;
        }

        videos.forEach(video => {

            const card = document.createElement("div");
            card.className = "profile-video-card";

            const player = document.createElement("video");

            player.src = supabaseClient.storage
                .from("vybex-videos")
                .getPublicUrl(video.video_path)
                .data.publicUrl;

            player.controls = true;
            player.playsInline = true;
            player.preload = "metadata";
            player.muted = true;

            const caption = document.createElement("p");
            caption.textContent = video.caption || "My VYBEX video";

            card.appendChild(player);
            card.appendChild(caption);
            gallery.appendChild(card);

        });

    } catch (error) {

        console.error("Profile video gallery error:", error);
        gallery.textContent = "Gallery error: " + error.message;

    }
}

/* LOAD VIDEOS WHEN PROFILE OPENS */



if (profileScreen) {

    const profileObserver = new MutationObserver(() => {

        if (
            profileScreen.classList.contains("active") ||
            profileScreen.style.display === "block"
        ) {
            loadVybexProfileVideos();
        }

    });

    profileObserver.observe(profileScreen, {
        attributes: true,
        attributeFilter: ["class", "style"]
    });

}

// Initial gallery load
loadVybexProfileVideos();

console.log("VYBEX Profile Video Gallery Ready.");

