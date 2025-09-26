   
        // Data storage and management
        class GoalManager {
            constructor() {
                this.goals = this.loadGoals();
                this.nextId = this.getNextId();
            }
            
            loadGoals() {
                const stored = localStorage.getItem('smartGoals');
                return stored ? JSON.parse(stored) : [];
            }
            
            saveGoals() {
                localStorage.setItem('smartGoals', JSON.stringify(this.goals));
                this.updateStats();
            }
            
            getNextId() {
                if (this.goals.length === 0) return 1;
                return Math.max(...this.goals.map(goal => goal.id)) + 1;
            }
            
            addGoal(goalData) {
                const goal = {
                    id: this.nextId++,
                    title: goalData.title,
                    description: goalData.description,
                    category: goalData.category,
                    dueDate: goalData.dueDate,
                    target: goalData.target,
                    current: parseInt(goalData.current) || 0,
                    unit: goalData.unit,
                    createdAt: new Date().toISOString(),
                    completed: false
                };
                
                this.goals.push(goal);
                this.saveGoals();
                return goal;
            }
            
            updateGoal(id, updates) {
                const goalIndex = this.goals.findIndex(goal => goal.id === id);
                if (goalIndex !== -1) {
                    this.goals[goalIndex] = { ...this.goals[goalIndex], ...updates };
                    this.saveGoals();
                    return true;
                }
                return false;
            }
            
            deleteGoal(id) {
                this.goals = this.goals.filter(goal => goal.id !== id);
                this.saveGoals();
            }
            
            getGoals() {
                return this.goals;
            }
            
            getActiveGoals() {
                return this.goals.filter(goal => !goal.completed);
            }
            
            getCompletedGoals() {
                return this.goals.filter(goal => goal.completed);
            }
            
            updateStats() {
                const total = this.goals.length;
                const completed = this.getCompletedGoals().length;
                const inProgress = this.getActiveGoals().length;
                
                // Calculate behind schedule goals
                const today = new Date();
                const behind = this.getActiveGoals().filter(goal => {
                    const dueDate = new Date(goal.dueDate);
                    return dueDate < today;
                }).length;
                
                document.getElementById('total-goals').textContent = total;
                document.getElementById('completed-goals').textContent = completed;
                document.getElementById('in-progress-goals').textContent = inProgress;
                document.getElementById('behind-goals').textContent = behind;
            }
        }

        // UI Management
        class GoalUI {
            constructor(goalManager) {
                this.goalManager = goalManager;
                this.currentGoalId = null;
                this.initializeEventListeners();
                this.renderAllTabs(); // Render all tabs initially
            }
            
            initializeEventListeners() {
                // Form submission
                document.getElementById('goal-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleFormSubmit();
                });
                
                // Tab switching
                document.querySelectorAll('.tab').forEach(tab => {
                    tab.addEventListener('click', () => {
                        this.switchTab(tab.dataset.tab);
                    });
                });
                
                // Modal close buttons
                document.querySelectorAll('.close-modal').forEach(button => {
                    button.addEventListener('click', () => {
                        this.hideModals();
                    });
                });
                
                // Cancel buttons
                document.getElementById('cancel-progress').addEventListener('click', () => {
                    this.hideModals();
                });
                
                document.getElementById('cancel-delete').addEventListener('click', () => {
                    this.hideModals();
                });
                
                // Save progress button
                document.getElementById('save-progress').addEventListener('click', () => {
                    this.saveProgress();
                });
                
                // Confirm delete button
                document.getElementById('confirm-delete').addEventListener('click', () => {
                    this.confirmDelete();
                });
                
                // Close modals when clicking outside
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.addEventListener('click', (e) => {
                        if (e.target === modal) {
                            this.hideModals();
                        }
                    });
                });
            }
            
            handleFormSubmit() {
                const formData = {
                    title: document.getElementById('goal-title').value,
                    description: document.getElementById('goal-description').value,
                    category: document.getElementById('goal-category').value,
                    dueDate: document.getElementById('goal-due-date').value,
                    target: document.getElementById('goal-target').value,
                    current: document.getElementById('goal-current').value,
                    unit: document.getElementById('goal-unit').value
                };
                
                this.goalManager.addGoal(formData);
                this.renderAllTabs(); // Update all tabs when new goal is added
                this.resetForm();
            }
            
            resetForm() {
                document.getElementById('goal-form').reset();
                document.getElementById('goal-current').value = 0;
            }
            
            switchTab(tabName) {
                console.log('Switching to tab:', tabName);
                
                // Update active tab
                document.querySelectorAll('.tab').forEach(tab => {
                    tab.classList.remove('active');
                });
                document.querySelector(`.tab[data-tab="${tabName}"]`).classList.add('active');
                
                // Show active content
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tabName}-goals`).classList.add('active');
                
                // Render the active tab content
                this.renderTabContent(tabName);
            }
            
            // Render all tabs to keep them updated
            renderAllTabs() {
                console.log('Rendering all tabs');
                this.renderTabContent('all');
                this.renderTabContent('active');
                this.renderTabContent('completed');
            }
            
            // Render specific tab content
            renderTabContent(tabName) {
                console.log('Rendering tab:', tabName);
                
                let goalsToRender = [];
                let containerId = '';
                
                switch(tabName) {
                    case 'all':
                        goalsToRender = this.goalManager.getGoals();
                        containerId = 'goals-container';
                        break;
                    case 'active':
                        goalsToRender = this.goalManager.getActiveGoals();
                        containerId = 'active-goals-container';
                        break;
                    case 'completed':
                        goalsToRender = this.goalManager.getCompletedGoals();
                        containerId = 'completed-goals-container';
                        break;
                }
                
                console.log(`Goals for ${tabName}:`, goalsToRender);
                this.renderGoalList(containerId, goalsToRender);
            }
            
            renderGoalList(containerId, goals) {
                const container = document.getElementById(containerId);
                console.log(`Rendering ${goals.length} goals in ${containerId}`);
                
                if (goals.length === 0) {
                    container.innerHTML = `
                        <div class="empty-state">
                            <i>🎯</i>
                            <h3>No goals found</h3>
                            <p>${containerId === 'completed-goals-container' ? 
                                'You haven\'t completed any goals yet.' : 
                                'Start by adding your first SMART goal!'}</p>
                        </div>
                    `;
                    return;
                }
                
                container.innerHTML = goals.map(goal => this.createGoalElement(goal)).join('');
                
                // Add event listeners to the new elements
                container.querySelectorAll('.delete-goal').forEach(button => {
                    button.addEventListener('click', (e) => {
                        const goalId = parseInt(e.target.closest('.goal-item').dataset.id);
                        this.showDeleteModal(goalId);
                    });
                });
                
                container.querySelectorAll('.complete-goal').forEach(button => {
                    button.addEventListener('click', (e) => {
                        const goalId = parseInt(e.target.closest('.goal-item').dataset.id);
                        this.toggleCompleteGoal(goalId);
                    });
                });
                
                container.querySelectorAll('.update-progress').forEach(button => {
                    button.addEventListener('click', (e) => {
                        const goalId = parseInt(e.target.closest('.goal-item').dataset.id);
                        this.showProgressModal(goalId);
                    });
                });
            }
            
            createGoalElement(goal) {
                const progress = (goal.current / goal.target) * 100;
                const dueDate = new Date(goal.dueDate);
                const today = new Date();
                const isOverdue = dueDate < today && !goal.completed;
                const daysRemaining = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                
                return `
                    <div class="goal-item" data-id="${goal.id}">
                        <div class="goal-header">
                            <div class="goal-title">${goal.title}</div>
                            <div class="goal-actions">
                                <button class="update-progress secondary">Update Progress</button>
                                <button class="complete-goal ${goal.completed ? 'secondary' : 'success'}">
                                    ${goal.completed ? 'Reopen' : 'Complete'}
                                </button>
                                <button class="delete-goal danger">Delete</button>
                            </div>
                        </div>
                        <div class="goal-meta">
                            <span class="badge badge-primary">${goal.category}</span>
                            <span class="badge ${isOverdue ? 'badge-warning' : 'badge-primary'}">
                                Due: ${dueDate.toLocaleDateString()} 
                                ${isOverdue ? '(Overdue)' : `(${daysRemaining} days left)`}
                            </span>
                            ${goal.completed ? '<span class="badge badge-success">Completed</span>' : ''}
                        </div>
                        <p>${goal.description}</p>
                        <div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress" style="width: ${goal.completed ? 100 : Math.min(progress, 100)}%"></div>
                            </div>
                            <div class="progress-text">
                                <span>Progress: ${goal.current} / ${goal.target} ${goal.unit}</span>
                                <span>${goal.completed ? '100%' : Math.round(progress)}%</span>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            showDeleteModal(goalId) {
                this.currentGoalId = goalId;
                const goal = this.goalManager.getGoals().find(g => g.id === goalId);
                if (goal) {
                    document.getElementById('delete-message').textContent = 
                        `Are you sure you want to delete the goal "${goal.title}"?`;
                    document.getElementById('delete-modal').style.display = 'flex';
                }
            }
            
            confirmDelete() {
                if (this.currentGoalId) {
                    this.goalManager.deleteGoal(this.currentGoalId);
                    this.hideModals();
                    this.renderAllTabs(); // Update all tabs after deletion
                }
            }
            
            toggleCompleteGoal(goalId) {
                const goal = this.goalManager.getGoals().find(g => g.id === goalId);
                if (goal) {
                    this.goalManager.updateGoal(goalId, { completed: !goal.completed });
                    this.renderAllTabs(); // Update all tabs when completion status changes
                }
            }
            
            showProgressModal(goalId) {
                this.currentGoalId = goalId;
                const goal = this.goalManager.getGoals().find(g => g.id === goalId);
                if (!goal) return;
                
                document.getElementById('progress-value').value = goal.current;
                document.getElementById('progress-value').max = goal.target;
                document.getElementById('progress-max').textContent = `Max: ${goal.target} ${goal.unit}`;
                
                document.getElementById('progress-modal').style.display = 'flex';
            }
            
            saveProgress() {
                if (this.currentGoalId) {
                    const progressValue = parseInt(document.getElementById('progress-value').value);
                    const goal = this.goalManager.getGoals().find(g => g.id === this.currentGoalId);
                    
                    if (!isNaN(progressValue) && progressValue >= 0 && progressValue <= goal.target) {
                        this.goalManager.updateGoal(this.currentGoalId, { current: progressValue });
                        this.hideModals();
                        this.renderAllTabs(); // Update all tabs after progress change
                    } else {
                        alert('Please enter a valid number between 0 and ' + goal.target);
                    }
                }
            }
            
            hideModals() {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.style.display = 'none';
                });
                this.currentGoalId = null;
            }
        }

        // Initialize the application
        document.addEventListener('DOMContentLoaded', () => {
            const goalManager = new GoalManager();
            const goalUI = new GoalUI(goalManager);
            
            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('goal-due-date').min = today;
        });
