// Requires database.js to be loaded first.

document.addEventListener('DOMContentLoaded', () => {
    const isElectron = typeof window.electronAPI !== 'undefined';
    const mealPlanContainer = document.getElementById('meal-plan-container');
    const backToSearchBtn = document.getElementById('back-to-search-btn');

    const mealPlanDB = new MealPlanDB();
    const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // Helper to display messages
    function displayMessage(text, isError = false) {
        // Find or create a dedicated message box at the top
        let messageBox = document.getElementById('planner-message-box');
        if (!messageBox) {
            messageBox = document.createElement('div');
            messageBox.id = 'planner-message-box';
            messageBox.className = 'message-box';
            mealPlanContainer.prepend(messageBox);
        }
        
        messageBox.className = `message-box message ${isError ? 'error' : 'info'}`;
        messageBox.innerHTML = text;
        
        if (!isError) {
             setTimeout(() => messageBox.remove(), 3000); 
        }
    }


    /**
     * Renders the meal plan for a single day.
     * @param {string} day - The day of the week.
     * @param {Array<Object>} recipes - List of recipes for that day.
     */
    function renderDayCard(day, recipes) {
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        dayCard.id = `day-${day.toLowerCase()}`;
        
        dayCard.innerHTML = `
            <h2 class="day-title">${day}</h2>
            <div class="recipe-list">
                ${recipes.map(recipe => `
                    <div class="meal-item" data-recipe-id="${recipe.id}" data-day="${day}">
                        <img src="${recipe.image}" alt="${recipe.title}" class="meal-image">
                        <div class="meal-details">
                            <h3 class="meal-title">${recipe.title}</h3>
                            <p class="used-info">Used Sunnah: ${recipe.usedIngredients.join(', ')}</p>
                            
                            <!-- U in CRUD: Notes/Update Area -->
                            <div class="notes-area">
                                <textarea 
                                    class="recipe-notes" 
                                    placeholder="Add notes or reflection here..."
                                    data-recipe-id="${recipe.id}" 
                                    data-day="${day}"
                                >${recipe.notes || ''}</textarea>
                                <button 
                                    class="save-note-btn" 
                                    data-recipe-id="${recipe.id}" 
                                    data-day="${day}"
                                >Update Note</button>
                            </div>

                            <!-- D in CRUD: Delete Button -->
                            <button 
                                class="delete-recipe-btn" 
                                data-recipe-id="${recipe.id}" 
                                data-day="${day}"
                            >Delete Meal</button>
                        </div>
                    </div>
                `).join('') || '<p class="no-meals">No meals planned.</p>'}
            </div>
        `;

        return dayCard;
    }


    /**
     * R in CRUD: Reads the entire meal plan and renders the UI.
     */
    function renderMealPlan() {
        // Clear existing content
        mealPlanContainer.innerHTML = ''; 
        
        const mealPlan = mealPlanDB.getMealPlan(); // Get data from DB class
        
        const gridWrapper = document.createElement('div');
        gridWrapper.className = 'planner-grid';

        DAYS_OF_WEEK.forEach(day => {
            const recipes = mealPlan[day] || [];
            gridWrapper.appendChild(renderDayCard(day, recipes));
        });
        
        mealPlanContainer.appendChild(gridWrapper);
    }


    /**
     * U in CRUD: Handler for updating the meal notes.
     */
    function handleUpdateNote(recipeId, day) {
        const dayCard = document.getElementById(`day-${day.toLowerCase()}`);
        const notesElement = dayCard.querySelector(`.recipe-notes[data-recipe-id="${recipeId}"]`);
        
        if (notesElement) {
            const newNotes = notesElement.value;
            const success = mealPlanDB.updateRecipeNotes(day, recipeId, newNotes);
            if (success) {
                displayMessage(`📝 Note for ${day} meal updated successfully!`);
            } else {
                displayMessage('❌ Error updating note.', true);
            }
        }
    }


    /**
     * D in CRUD: Handler for deleting a meal from the plan.
     */
    function handleDeleteRecipe(recipeId, day) {
        if (confirm(`Are you sure you want to delete this meal from ${day}?`)) {
            const success = mealPlanDB.deleteRecipe(day, recipeId);
            if (success) {
                displayMessage(`🗑️ Meal successfully deleted from ${day}!`);
                renderMealPlan(); // Re-render the whole plan to update the UI
            } else {
                displayMessage('❌ Error deleting meal.', true);
            }
        }
    }
    
    // Initial call to display the meal plan (R)
    renderMealPlan();


    // Event Delegation for RUD operations on the planner page
    mealPlanContainer.addEventListener('click', (event) => {
        const target = event.target;
        
        // Handle Update (U)
        if (target.classList.contains('save-note-btn')) {
            const recipeId = parseInt(target.dataset.recipeId);
            const day = target.dataset.day;
            handleUpdateNote(recipeId, day);
        }
        
        // Handle Delete (D)
        if (target.classList.contains('delete-recipe-btn')) {
            const recipeId = parseInt(target.dataset.recipeId);
            const day = target.dataset.day;
            handleDeleteRecipe(recipeId, day);
        }
    });


    // Navigation setup
    backToSearchBtn.addEventListener('click', () => {
        if (isElectron) {
            window.electronAPI.navigateTo('index.html');
        } else {
            displayMessage("⚠️ Navigation only works when running the app with Electron ('npm start').", true);
        }
    });
});