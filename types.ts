
export interface Recipe {
  recipeName: string;
  description: string;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  servings: string;
  ingredients: string[];
  instructions: string[];
}

export interface Preferences {
    dietary: string;
    cuisine: string;
    mealType: string;
}
