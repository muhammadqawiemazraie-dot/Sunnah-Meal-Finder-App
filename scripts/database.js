class MealPlanDB {
    constructor() {
        this.STORAGE_KEY = 'sunnahMealPlan';
    }

    /**
     * Read: Retrieves the entire meal plan.
     * @returns {Object} - The meal plan object (e.g., { 'Monday': [], 'Tuesday': [...] }).
     */
    getMealPlan() {
        const planJson = localStorage.getItem(this.STORAGE_KEY);
        const defaultPlan = {
            'Monday': [], 'Tuesday': [], 'Wednesday': [], 
            'Thursday': [], 'Friday': [], 'Saturday': [], 'Sunday': []
        };
        return planJson ? JSON.parse(planJson) : defaultPlan;
    }

    /**
     * Create/Update: Saves the entire meal plan (full replacement for simplicity).
     * @param {Object} plan - The complete meal plan object to save.
     */
    saveMealPlan(plan) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(plan));
    }

    /**
     * Create: Adds a recipe to a specific day.
     * @param {string} day - The day of the week (e.g., 'Monday').
     * @param {Object} recipe - The recipe object to add.
     */
    addRecipeToDay(day, recipe) {
        const plan = this.getMealPlan();
        if (plan[day]) {
            plan[day].push(recipe);
            this.saveMealPlan(plan);
            return true;
        }
        return false;
    }
    
    /**
     * Delete: Removes a recipe from a specific day by its ID and index.
     * @param {string} day - The day of the week.
     * @param {number} recipeIndex - The index of the recipe within the day's array.
     */
    deleteRecipeFromDay(day, recipeIndex) {
        const plan = this.getMealPlan();
        if (plan[day] && recipeIndex >= 0 && recipeIndex < plan[day].length) {

            plan[day].splice(recipeIndex, 1); 
            this.saveMealPlan(plan);
            return true;
        }
        return false;
    }

    /**
     * Update: Allows editing a recipe's details (e.g., adding notes).
     * @param {string} day - The day of the week.
     * @param {number} recipeIndex - The index of the recipe.
     * @param {Object} updates - Object containing fields to update (e.g., { notes: 'Add extra dates.' }).
     */
    updateRecipeNotes(day, recipeIndex, updates) {
        const plan = this.getMealPlan();
        if (plan[day] && recipeIndex >= 0 && recipeIndex < plan[day].length) {
            plan[day][recipeIndex] = { ...plan[day][recipeIndex], ...updates };
            this.saveMealPlan(plan);
            return true;
        }
        return false;
    }
}
const mealPlanDB = new MealPlanDB();