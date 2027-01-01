/* ====================================================================
   Employee Logger — app.js
   AngularJS module, all controllers, localStorage utilities, jQuery handlers
   Public portfolio demo - fictional records
   ==================================================================== */

/* ------------------------------------------------------------------
   localStorage utility — persists attendance and tasks across pages
   ------------------------------------------------------------------ */
var Storage = {
    getAttendance: function () {
        var saved = localStorage.getItem('el_public_demo_v1_attendance');
        return saved ? JSON.parse(saved) : null;
    },
    saveAttendance: function (statusMap) {
        localStorage.setItem('el_public_demo_v1_attendance', JSON.stringify(statusMap));
    },
    getTasks: function () {
        var saved = localStorage.getItem('el_public_demo_v1_tasks');
        return saved ? JSON.parse(saved) : null;
    },
    saveTasks: function (tasks) {
        localStorage.setItem('el_public_demo_v1_tasks', JSON.stringify(tasks));
    },
    getNextId: function () {
        return parseInt(localStorage.getItem('el_public_demo_v1_nextId') || '4');
    },
    saveNextId: function (id) {
        localStorage.setItem('el_public_demo_v1_nextId', id.toString());
    }
};

/* ------------------------------------------------------------------
   Default tasks — shown on first load before any localStorage data
   ------------------------------------------------------------------ */
var DEFAULT_TASKS = [
    {
        id: 1,
        title: 'Prepare Monthly Report',
        assignedTo: 'Demo Engineering 1',
        dueDate: '2026-06-20',
        priority: 'High',
        description: 'Prepare the Q2 financial report for management review.',
        status: 'Pending'
    },
    {
        id: 2,
        title: 'Update Employee Records',
        assignedTo: 'Demo HR 2',
        dueDate: '2026-06-18',
        priority: 'Medium',
        description: 'Update all HR records and employee profile data.',
        status: 'Pending'
    },
    {
        id: 3,
        title: 'Website Content Review',
        assignedTo: 'Demo Marketing 4',
        dueDate: '2026-06-15',
        priority: 'Low',
        description: 'Review and update content for the marketing campaign.',
        status: 'Completed'
    }
];

/* ------------------------------------------------------------------
   AngularJS: Define the main application module
   'employeeApp' matches ng-app="employeeApp" on each inner page
   ------------------------------------------------------------------ */
var app = angular.module('employeeApp', []);

/* ==================================================================
   DashboardController
   Loads employees via AJAX, applies saved attendance from localStorage,
   reads tasks from localStorage — computes all three dashboard stats.
   ================================================================== */
app.controller('DashboardController', function ($scope) {

    $scope.employees = [];
    // Load tasks from localStorage, fall back to defaults if first visit
    $scope.tasks = Storage.getTasks() || JSON.parse(JSON.stringify(DEFAULT_TASKS));

    // Live stat functions — re-evaluated by AngularJS on every digest cycle
    $scope.totalEmployees = function () { return $scope.employees.length; };

    $scope.presentCount = function () {
        return $scope.employees.filter(function (e) {
            return e.status === 'Present';
        }).length;
    };

    $scope.pendingCount = function () {
        return $scope.tasks.filter(function (t) {
            return t.status === 'Pending';
        }).length;
    };

    // AJAX: load employees.json, then apply any saved attendance overrides
    $.ajax({
        url: 'data/employees.json',
        method: 'GET',
        dataType: 'json',
        success: function (data) {
            // $scope.$apply() tells AngularJS to update the view after this async callback
            $scope.$apply(function () {
                var saved = Storage.getAttendance();
                data.forEach(function (emp) {
                    // Apply saved status from localStorage if it exists
                    if (saved && saved[emp.id]) {
                        emp.status = saved[emp.id];
                    }
                    $scope.employees.push(emp);
                });
            });
        },
        error: function () {
            console.error('AJAX Error: Could not load data/employees.json');
        }
    });
});

/* ==================================================================
   AttendanceController
   Loads employees via AJAX, applies saved attendance, saves changes
   back to localStorage on every dropdown change (ng-change).
   ================================================================== */
app.controller('AttendanceController', function ($scope) {

    $scope.employees = [];

    // AJAX: load employees from JSON file, apply localStorage overrides
    $.ajax({
        url: 'data/employees.json',
        method: 'GET',
        dataType: 'json',
        success: function (data) {
            $scope.$apply(function () {
                var saved = Storage.getAttendance();
                data.forEach(function (emp) {
                    if (saved && saved[emp.id]) {
                        emp.status = saved[emp.id];
                    }
                    $scope.employees.push(emp);
                });
            });
        },
        error: function () {
            $scope.$apply(function () {
                $scope.employees.push({
                    id: '---', name: 'Failed to load employees.json',
                    department: 'Check file path & Live Server', status: 'Absent'
                });
            });
        }
    });

    // Persist current attendance statuses to localStorage
    // Called via ng-change on each status dropdown
    $scope.saveAttendance = function () {
        var map = {};
        $scope.employees.forEach(function (e) { map[e.id] = e.status; });
        Storage.saveAttendance(map);
    };

    // Marks all employees Present — called from the jQuery click handler below
    $scope.markAllPresent = function () {
        $scope.employees.forEach(function (emp) { emp.status = 'Present'; });
        $scope.saveAttendance();
    };
});

/* ==================================================================
   TaskController
   Manages task CRUD. Tasks are persisted to localStorage so they
   survive page navigation and show up on the Dashboard.
   ================================================================== */
app.controller('TaskController', function ($scope) {

    // Load tasks from localStorage, fall back to defaults on first visit
    $scope.tasks = Storage.getTasks() || JSON.parse(JSON.stringify(DEFAULT_TASKS));

    $scope.employees = []; // populated via AJAX (for the "Assign To" dropdown)

    // AJAX: load employee names for the Assign To dropdown
    $.ajax({
        url: 'data/employees.json',
        method: 'GET',
        dataType: 'json',
        success: function (data) {
            $scope.$apply(function () {
                data.forEach(function (emp) { $scope.employees.push(emp); });
            });
        }
    });

    // New task form model (ng-model bound in HTML)
    $scope.newTask = {
        title: '', assignedTo: '', dueDate: '', priority: 'Medium', description: ''
    };

    $scope.statusFilter   = ''; // '' = All, 'Pending', 'Completed'
    $scope.priorityFilter = ''; // '' = All, 'Low', 'Medium', 'High'

    // Returns tasks matching both the status and priority filters
    $scope.getFilteredTasks = function () {
        return $scope.tasks.filter(function (t) {
            var statusOk   = !$scope.statusFilter   || t.status   === $scope.statusFilter;
            var priorityOk = !$scope.priorityFilter || t.priority === $scope.priorityFilter;
            return statusOk && priorityOk;
        });
    };

    // Add a new task (triggered by ng-submit on the form)
    $scope.addTask = function () {
        if (!$scope.newTask.title || !$scope.newTask.title.trim() || !$scope.newTask.dueDate) {
            alert('Please fill in at least a Task Title and Due Date.');
            return;
        }
        var nextId = Storage.getNextId();
        $scope.tasks.push({
            id: nextId,
            title:       $scope.newTask.title.trim(),
            assignedTo:  $scope.newTask.assignedTo  || 'Unassigned',
            dueDate:     (typeof $scope.newTask.dueDate === 'string') ? $scope.newTask.dueDate : [$scope.newTask.dueDate.getFullYear(), String($scope.newTask.dueDate.getMonth()+1).padStart(2,'0'), String($scope.newTask.dueDate.getDate()).padStart(2,'0')].join('-'),
            priority:    $scope.newTask.priority    || 'Medium',
            description: $scope.newTask.description || '',
            status:      'Pending'
        });
        Storage.saveNextId(nextId + 1);
        Storage.saveTasks($scope.tasks);
        $scope.clearForm();
    };

    // Reset the new-task form
    $scope.clearForm = function () {
        $scope.newTask = {
            title: '', assignedTo: '', dueDate: '', priority: 'Medium', description: ''
        };
    };

    // Mark a task as Completed — dashboard pending count updates on next visit
    $scope.markComplete = function (task) {
        task.status = 'Completed';
        Storage.saveTasks($scope.tasks);
    };

    // jQuery: fade out the task card, then remove it from scope and localStorage
    $scope.deleteTask = function (task) {
        $('#task-' + task.id).fadeOut(350, function () {
            $scope.$apply(function () {
                var idx = $scope.tasks.indexOf(task);
                if (idx > -1) $scope.tasks.splice(idx, 1);
                Storage.saveTasks($scope.tasks);
            });
        });
    };

    // Returns the correct CSS class for a task's priority badge
    $scope.getPriorityClass = function (p) {
        if (p === 'High')   return 'badge-high';
        if (p === 'Medium') return 'badge-medium';
        return 'badge-low';
    };
});

/* ==================================================================
   jQuery: DOM event handlers — run after the full page loads
   These work across all pages; selectors that don't exist are no-ops
   ================================================================== */
$(document).ready(function () {

    /* ----
       jQuery: Highlight the active nav link based on current page filename
    ---- */
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    $('.nav-link[href="' + currentPage + '"]').addClass('active');

    /* ----
       jQuery: Attendance search — .keyup() filters table rows in real time
       Adds/removes CSS class 'hidden-row' (defined in styles.css)
    ---- */
    $('#searchEmployee').on('keyup', function () {
        var query = $(this).val().toLowerCase().trim();
        $('#attendanceTable tbody tr').each(function () {
            // Name is in the 2nd cell (index 1)
            var name = $(this).find('td:eq(1)').text().toLowerCase();
            if (query === '' || name.indexOf(query) !== -1) {
                $(this).removeClass('hidden-row');
            } else {
                $(this).addClass('hidden-row');
            }
        });
    });

    /* ----
       jQuery: "Mark All Present" button — reaches into the AngularJS scope
       and calls markAllPresent() inside $apply() so Angular updates the view
    ---- */
    $('#markAllPresent').on('click', function () {
        var el    = document.querySelector('[ng-controller="AttendanceController"]');
        var scope = angular.element(el).scope();
        if (scope) {
            scope.$apply(function () { scope.markAllPresent(); });
        }
    });

    /* ----
       jQuery: Welcome page — staggered card fade-in animation
       Adds CSS class 'visible' to each .welcome-card with a delay
       (CSS handles the actual transition: opacity + translateY)
    ---- */
    if ($('.welcome-card').length) {
        $('.welcome-card').each(function (i) {
            var $card = $(this);
            setTimeout(function () {
                $card.addClass('visible');
            }, 180 + i * 160);
        });
    }

});

