package com.homekitchen.backend.service;

import com.homekitchen.backend.exception.FoodException;
import com.homekitchen.backend.model.FoodItem;
import com.homekitchen.backend.repository.FoodItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FoodService {

    private final FoodItemRepository repository;

    public FoodService(FoodItemRepository repository) {
        this.repository = repository;
    }

    public List<FoodItem> getAllFoods() {
        return repository.findAll();
    }

    private void validateFood(FoodItem foodItem) {
        if (foodItem.getPrice() < 0) {
            throw new FoodException("Price cannot be negative", HttpStatus.BAD_REQUEST);
        }

        if (foodItem.getName() == null || foodItem.getName().isBlank()) {
            throw new FoodException("Food name cannot be empty", HttpStatus.BAD_REQUEST);
        }
    }

    public FoodItem addFood(FoodItem foodItem) {
        validateFood(foodItem);
        return repository.save(foodItem);
    }

    public void deleteFood(Long id) {
        if (!repository.existsById(id)) {
            throw new FoodException("Food item not found", HttpStatus.NOT_FOUND);
        }

        repository.deleteById(id);
    }

    public void deleteAllFoods() {
        repository.deleteAll();
    }

    public FoodItem updateFood(Long id, FoodItem updatedFood) {
        validateFood(updatedFood);

        FoodItem foodItem = repository.findById(id)
                .orElseThrow(() -> new FoodException("Food item not found", HttpStatus.NOT_FOUND));

        foodItem.setName(updatedFood.getName());
        foodItem.setPrice(updatedFood.getPrice());
        foodItem.setCategory(updatedFood.getCategory());
        foodItem.setAvailable(updatedFood.isAvailable());
        foodItem.setDescription(updatedFood.getDescription());

        return repository.save(foodItem);
    }

    public List<FoodItem> getFoodsByCategory(String category) {
        return repository.findByCategory(category);
    }
}