// ---------- Feature 1: contact form checks ----------
const form = document.querySelector('#contact-form');
const statusMessage = document.querySelector('#form-status');
const fieldIds = ['full-name', 'email', 'mobile', 'reason', 'source', 'team-size', 'message', 'consent'];
let hasSubmitted = false;

// Shows a message in the error spot under a field (an empty message clears it)
function showError(fieldId, message) {
    const errorSpot = document.querySelector('#' + fieldId + '-error');
    errorSpot.textContent = message;
}

// Checks one field and throws an Error with a friendly message if the value is not valid
function checkField(fieldId) {
    if (fieldId === 'reason') {
        const chosen = document.querySelector('input[name="reason"]:checked');
        if (!chosen) {
            throw new Error('Please choose a reason for contacting me.');
        }
        return;
    }

    if (fieldId === 'consent') {
        if (!document.querySelector('#consent').checked) {
            throw new Error('Please tick the box so I can contact you back.');
        }
        return;
    }

    const value = document.querySelector('#' + fieldId).value.trim();

    if (fieldId === 'full-name') {
        if (value.length < 2) {
            throw new Error('Please enter your full name (at least 2 characters).');
        }
    } else if (fieldId === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            throw new Error('Please enter a valid email, like name@example.com.');
        }
    } else if (fieldId === 'mobile') {
        if (value !== '' && !/^09[0-9]{9}$/.test(value)) {
            throw new Error('Mobile number must be 11 digits starting with 09.');
        }
    } else if (fieldId === 'team-size') {
        const size = Number(value);
        if (value !== '' && (Number.isNaN(size) || size < 1 || size > 20)) {
            throw new Error('Team size must be a number from 1 to 20.');
        }
    } else if (fieldId === 'source') {
        if (value === '') {
            throw new Error('Please tell me how you found my portfolio.');
        }
    } else if (fieldId === 'message') {
        if (value.length < 10 || value.length > 500) {
            throw new Error('Your message must be 10 to 500 characters long.');
        }
    }
}

// Moves the cursor to a field (or the first radio button of a group) and scrolls to it
function focusField(fieldId) {
    const selector = fieldId === 'reason' ? 'input[name="reason"]' : '#' + fieldId;
    document.querySelector(selector).focus();
}

// Runs on submit: checks every field, shows errors on the page, and shows a success message when all pass
function validateForm(event) {
    event.preventDefault();
    hasSubmitted = true;
    let errorCount = 0;
    let firstInvalid = null;

    for (const fieldId of fieldIds) {
        try {
            checkField(fieldId);
            showError(fieldId, '');
        } catch (error) {
            showError(fieldId, error.message);
            errorCount++;
            if (firstInvalid === null) {
                firstInvalid = fieldId;
            }
        }
    }

    if (errorCount === 0) {
        statusMessage.className = 'form-status success';
        statusMessage.textContent = 'Success! Your message passed all checks.';
    } else {
        statusMessage.className = 'form-status error';
        statusMessage.textContent = 'Please fix the ' + errorCount + ' problem(s) shown above.';
        focusField(firstInvalid);
    }
}

// Clears every error message and the status message when the form is reset
function clearMessages() {
    for (const fieldId of fieldIds) {
        showError(fieldId, '');
    }
    statusMessage.textContent = '';
    statusMessage.className = 'form-status';
    hasSubmitted = false;
}

// Clears the red status message once every error has been fixed
function updateStatus() {
    let remaining = 0;

    for (const fieldId of fieldIds) {
        if (document.querySelector('#' + fieldId + '-error').textContent !== '') {
            remaining++;
        }
    }

    if (remaining === 0) {
        statusMessage.textContent = '';
        statusMessage.className = 'form-status';
    } else {
        statusMessage.className = 'form-status error';
        statusMessage.textContent = 'Please fix the ' + remaining + ' problem(s) shown above.';
    }
}

// Re-checks one field while the user edits it, but only if an error is already showing
function recheckField(fieldId) {
    if (!hasSubmitted) {
        return;
    }

    try {
        checkField(fieldId);
        showError(fieldId, '');
    } catch (error) {
        showError(fieldId, error.message);
    }

    updateStatus();
}

// The form only exists on contact.html, so check before adding the listener
if (form) {
    form.addEventListener('submit', validateForm);
    form.addEventListener('reset', clearMessages);

    for (const fieldId of fieldIds) {
        const selector = fieldId === 'reason' ? 'input[name="reason"]' : '#' + fieldId;
        for (const control of document.querySelectorAll(selector)) {
            control.addEventListener('input', function () {
                recheckField(fieldId);
            });
        }
    }
}

// ---------- Feature 2: project category filter ----------
const filterButtons = document.querySelectorAll('.filter-btn');
const projectGroups = document.querySelectorAll('.data-table tbody');
const projectCount = document.querySelector('#project-count');
const filterStatus = document.querySelector('#filter-status');


// Shows only the project groups in the chosen category and updates the total count
function filterProjects(category) {
    let shown = 0;
    let matched = false;

    for (const group of projectGroups) {
        if (category === 'all' || group.dataset.category === category) {
            group.hidden = false;
            shown += group.rows.length;
            matched = true;
        } else {
            group.hidden = true;
        }
    }

    if (!matched) {
        throw new Error('No projects were found for that category.');
    }

    projectCount.textContent = shown;
}

// Runs when a filter button is clicked: applies the filter and marks that button as the active one
function handleFilterClick(event) {
    const clicked = event.currentTarget;

    try {
        filterProjects(clicked.dataset.filter);
        filterStatus.textContent = '';

        for (const button of filterButtons) {
            button.setAttribute('aria-pressed', button === clicked ? 'true' : 'false');
        }
    } catch (error) {
        filterStatus.textContent = error.message;
    }
}

for (const button of filterButtons) {
    button.addEventListener('click', handleFilterClick);
}