
import React, { useState, useCallback } from 'react';
import type { Recipe, Preferences } from './types';
import { generateRecipe } from './services/geminiService';
import { MEAL_TYPES, CUISINE_TYPES, DIETARY_RESTRICTIONS, ChefHatIcon, TrashIcon, SparklesIcon, Spinner, ClockIcon, UsersIcon } from './constants';

// --- Sub-components defined outside the main component ---

interface IngredientTagProps {
    ingredient: string;
    onRemove: (ingredient: string) => void;
}

const IngredientTag: React.FC<IngredientTagProps> = ({ ingredient, onRemove }) => (
    <div className="flex items-center bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 text-sm font-medium px-3 py-1 rounded-full">
        <span>{ingredient}</span>
        <button onClick={() => onRemove(ingredient)} className="ml-2 text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-indigo-100">
            <TrashIcon />
        </button>
    </div>
);


interface RecipeCardProps {
    recipe: Recipe;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden animate-fade-in w-full max-w-3xl">
        <div className="p-6 sm:p-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{recipe.recipeName}</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">{recipe.description}</p>

            <div className="flex flex-wrap gap-4 mb-8 text-sm text-gray-700 dark:text-gray-300">
                <div className="flex items-center"><ClockIcon /><strong>Prep:</strong><span className="ml-1.5">{recipe.prepTime}</span></div>
                <div className="flex items-center"><ClockIcon /><strong>Cook:</strong><span className="ml-1.5">{recipe.cookTime}</span></div>
                <div className="flex items-center"><UsersIcon /><strong>Servings:</strong><span className="ml-1.5">{recipe.servings}</span></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b-2 border-indigo-200 dark:border-indigo-800 pb-2">Ingredients</h3>
                    <ul className="space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
                        {recipe.ingredients.map((item, index) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b-2 border-indigo-200 dark:border-indigo-800 pb-2">Instructions</h3>
                    <ol className="space-y-3 list-decimal list-inside text-gray-600 dark:text-gray-400">
                        {recipe.instructions.map((step, index) => (
                            <li key={index} className="pl-1">{step}</li>
                        ))}
                    </ol>
                </div>
            </div>
        </div>
    </div>
);

// --- Main App Component ---

const App: React.FC = () => {
    const [ingredients, setIngredients] = useState<string[]>(['Chicken Breast', 'Broccoli', 'Rice']);
    const [newIngredient, setNewIngredient] = useState<string>('');
    const [preferences, setPreferences] = useState<Preferences>({
        dietary: 'None',
        cuisine: 'Any',
        mealType: 'Dinner',
    });
    const [recipe, setRecipe] = useState<Recipe | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleAddIngredient = useCallback(() => {
        const trimmed = newIngredient.trim();
        if (trimmed && !ingredients.includes(trimmed)) {
            setIngredients(prev => [...prev, trimmed]);
            setNewIngredient('');
        }
    }, [newIngredient, ingredients]);

    const handleRemoveIngredient = useCallback((ingredientToRemove: string) => {
        setIngredients(prev => prev.filter(ing => ing !== ingredientToRemove));
    }, []);

    const handleGenerateRecipe = async () => {
        if (ingredients.length === 0) {
            setError("Please add at least one ingredient.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setRecipe(null);
        try {
            const result = await generateRecipe(ingredients, preferences);
            setRecipe(result);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handlePreferenceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setPreferences(prev => ({...prev, [name]: value}));
    }

    return (
        <div className="min-h-screen font-sans text-gray-800 dark:text-gray-200 p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="text-center my-8">
                    <div className="flex justify-center items-center gap-4 mb-4">
                        <ChefHatIcon />
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">AI Recipe Generator</h1>
                    </div>
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                        Turn your ingredients into a masterpiece.
                    </p>
                </header>

                <main>
                    <div className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-md p-6 mb-8 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Ingredients Section */}
                            <div className="space-y-4">
                                <label htmlFor="ingredient-input" className="block text-lg font-semibold text-gray-700 dark:text-gray-300">
                                    Your Ingredients
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        id="ingredient-input"
                                        type="text"
                                        value={newIngredient}
                                        onChange={(e) => setNewIngredient(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddIngredient()}
                                        placeholder="e.g., tomatoes, cheese"
                                        className="flex-grow bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                    />
                                    <button
                                        onClick={handleAddIngredient}
                                        className="bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900 transition-colors"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 min-h-[40px]">
                                    {ingredients.map(ing => (
                                        <IngredientTag key={ing} ingredient={ing} onRemove={handleRemoveIngredient} />
                                    ))}
                                </div>
                            </div>
                            
                            {/* Preferences Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Preferences</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label htmlFor="mealType" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Meal</label>
                                        <select id="mealType" name="mealType" value={preferences.mealType} onChange={handlePreferenceChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                            {MEAL_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="cuisine" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Cuisine</label>
                                        <select id="cuisine" name="cuisine" value={preferences.cuisine} onChange={handlePreferenceChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                            {CUISINE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="dietary" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Diet</label>
                                        <select id="dietary" name="dietary" value={preferences.dietary} onChange={handlePreferenceChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                            {DIETARY_RESTRICTIONS.map(type => <option key={type} value={type}>{type}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 text-center">
                            <button
                                onClick={handleGenerateRecipe}
                                disabled={isLoading}
                                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-lg px-8 py-3 rounded-full hover:shadow-lg hover:scale-105 transform transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                            >
                                <SparklesIcon className="h-5 w-5"/>
                                {isLoading ? 'Generating...' : 'Generate Recipe'}
                            </button>
                        </div>
                    </div>

                    <div className="mt-10 flex justify-center">
                        {isLoading && <Spinner />}
                        {error && (
                            <div className="bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-200 p-4 rounded-lg w-full max-w-2xl" role="alert">
                                <p className="font-bold">Oh no!</p>
                                <p>{error}</p>
                            </div>
                        )}
                        {recipe && <RecipeCard recipe={recipe} />}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;
