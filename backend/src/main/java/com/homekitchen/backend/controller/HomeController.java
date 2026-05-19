package com.homekitchen.backend.controller;

import com.homekitchen.backend.dto.ApiResponse;
import com.homekitchen.backend.model.FoodItem;
import com.homekitchen.backend.service.FoodService;

import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/foods")
public class HomeController {

    private final FoodService foodService;

    public HomeController(FoodService foodService) {
        this.foodService = foodService;
    }

    // ========================================
    // CUSTOMER APIs
    // ========================================

    // GET ALL FOODS
    @GetMapping
    public List<FoodItem> getAllFoods() {

        return foodService.getAllFoods();
    }

    // GET FOODS BY CATEGORY
    @GetMapping("/category/{category}")
    public List<FoodItem> getFoodsByCategory(
            @PathVariable String category
    ) {

        return foodService.getFoodsByCategory(category);
    }

    // ========================================
    // ADMIN APIs (JWT PROTECTED)
    // ========================================

    // ADD FOOD
    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public FoodItem addFood(
            @RequestBody FoodItem foodItem
    ) {

        return foodService.addFood(foodItem);
    }

    // UPDATE FOOD
    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}")
    public FoodItem updateFood(
            @PathVariable Long id,
            @RequestBody FoodItem updatedFood
    ) {

        return foodService.updateFood(
                id,
                updatedFood
        );
    }

    // DELETE FOOD BY ID
    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteFood(
            @PathVariable Long id
    ) {

        foodService.deleteFood(id);

        return ResponseEntity.ok(
                new ApiResponse(
                        "Food item deleted successfully"
                )
        );
    }

    // DELETE ALL FOODS
    @PreAuthorize("isAuthenticated()")
    @DeleteMapping
    public String deleteAllFoods() {

        foodService.deleteAllFoods();

        return "All food items deleted";
    }
}