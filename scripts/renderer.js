// Make sure to load the database.js and api.js scripts before this one in index.html!

document.addEventListener('DOMContentLoaded', () => {
    const isElectron = typeof window.electronAPI !== 'undefined';
    
    const searchForm = document.getElementById('search-form');
    const ingredientInput = document.getElementById('ingredient-input');
    const resultsContainer = document.getElementById('results-container');
    const goToPlannerBtn = document.getElementById('go-to-planner-btn');

    const recipeService = new RecipeService();
    const mealPlanDB = new MealPlanDB();
    const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];


    // Helper to display messages
    function displayMessage(text, isError = false) {
        resultsContainer.querySelector('.message-box')?.remove(); // Remove old message
        
        const messageBox = document.createElement('div');
        messageBox.className = `message-box message ${isError ? 'error' : 'info'}`;
        messageBox.innerHTML = text;
        
        // Insert message box above the results grid
        resultsContainer.prepend(messageBox); 
        
        if (!isError) {
             // Clear the message after 3 seconds only if it's a success/info message
             setTimeout(() => messageBox.remove(), 3000); 
        }
    }
    
    // Helper to safely unescape HTML entities
    function unescapeHtml(html) {
        const temp = document.createElement('div');
        temp.innerHTML = html;
        return temp.textContent;
    }

    // Handler for adding a recipe to the meal plan (CRUD: Create)
    function handleAddToPlan(event) {
        const button = event.target.closest('.add-to-plan-btn');
        if (!button) return; 

        try {
            // Get the day selected from the sibling select element
            const daySelect = button.closest('.add-plan-controls').querySelector('.day-select');
            const day = daySelect.value;
            
            if (!day) {
                 displayMessage('⚠️ Please select a day first!', true);
                 return;
            }

            const rawJson = button.getAttribute('data-recipe');
            const cleanJson = unescapeHtml(rawJson);
            const recipeData = JSON.parse(cleanJson); 

            // Add the recipe (C in CRUD)
            const success = mealPlanDB.addRecipeToDay(day, recipeData);
            if (success) {
                displayMessage(`✅ Successfully added ${recipeData.title} to ${day}'s plan!`);
            } else {
                displayMessage('❌ Error adding recipe to plan. Database save failed.', true);
            }
        } catch(e) {
            console.error("Error processing recipe data:", e);
            displayMessage("❌ Critical error: Could not read recipe data from button. Check console for details.", true);
        }
    }


    /**
     * Renders a single recipe card.
     */
    function renderRecipeCard(recipe) {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        
        // Prepare data for storage
        const recipeObject = {
            id: recipe.id,
            title: recipe.title,
            image: recipe.image,
            usedIngredients: recipe.usedIngredients.map(i => i.name), // Simplify ingredients
            missedIngredients: recipe.missedIngredients.map(i => i.name), // Simplify ingredients
            notes: '' 
        };
        
        // Escape internal quotes to prevent HTML breaking
        const recipeJsonEscaped = JSON.stringify(recipeObject).replace(/"/g, '&quot;');


        card.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.title}" class="recipe-image" onerror="this.onerror=null; this.src='https://placehold.co/312x231/cccccc/333333?text=Sunnah+Meal'">
            <div class="card-content">
                <h3 class="recipe-title">${recipe.title}</h3>
                <p class="ingredients-list">
                    <strong>Used Ingredients (Sunnah Foods):</strong> ${recipe.usedIngredients.map(i => i.name).join(', ') || 'N/A'}
                </p>
                <p class="ingredients-list missed">
                    <strong>Missing Ingredients:</strong> ${recipe.missedIngredients.map(i => i.name).join(', ') || 'None'}
                </p>
                
                <!-- NEW CONTROL AREA -->
                <div class="add-plan-controls">
                    <select class="day-select">
                        <option value="">Select Day</option>
                        ${DAYS_OF_WEEK.map(day => `<option value="${day}">${day}</option>`).join('')}
                    </select>
                    <!-- Button now relies on the select input value -->
                    <button class="add-to-plan-btn" data-recipe='${recipeJsonEscaped}'>Add</button>
                </div>
            </div>
        `;
        return card;
    }


    /**
     * Fetches and renders the recipes.
     */
    async function handleSearch(ingredients) {
        resultsContainer.innerHTML = '<div class="loading">Searching for Sunnah meals...</div>';

        const ingredientArray = ingredients.split(',').map(i => i.trim()).filter(i => i.length > 0);
        const finalIngredients = ingredientArray.length > 0 ? ingredientArray : ['dates', 'honey'];

        const recipes = await recipeService.searchRecipes(finalIngredients);

        resultsContainer.innerHTML = ''; // Clear loading spinner
        if (recipes.length === 0) {
            displayMessage(`No recipes found matching: ${finalIngredients.join(', ')}.`, true);
        } else {
            const gridWrapper = document.createElement('div');
            gridWrapper.className = 'results-grid';
            recipes.forEach(recipe => {
                gridWrapper.appendChild(renderRecipeCard(recipe));
            });
            resultsContainer.appendChild(gridWrapper);
        }
    }

    // Event listener for the Search Form submission
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const ingredients = ingredientInput.value;
        handleSearch(ingredients);
    });

    // Initial load: search for default sunnah foods
    handleSearch('dates, honey');


    // Event Delegation for 'Add to Meal Plan' Button
    resultsContainer.addEventListener('click', (event) => {
        if (event.target.closest('.add-to-plan-btn')) { 
            handleAddToPlan(event);
        }
    });

    // Navigation setup
    goToPlannerBtn.addEventListener('click', () => {
        if (isElectron) {
            window.electronAPI.navigateTo('meal-planner.html');
        } else {
            displayMessage("⚠️ Navigation only works when running the app with Electron ('npm start').", true);
        }
    });
});