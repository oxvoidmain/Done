  // Validation function
import type { User } from '$lib/shared/models';

export function validateFormData(formData: any, users: User[]): string | null {
  // Title validation
  if (!formData.title.trim()) {
    return 'Title is required';
  }
  
  if (formData.title.trim().length > 200) {
    return 'Title must be less than 200 characters';
  }
  
  // Description validation
  if (formData.description && formData.description.length > 1000) {
    return 'Description must be less than 1000 characters';
  }
  
  // Priority validation
  if (formData.priority && !['low', 'medium', 'high'].includes(formData.priority)) {
    return 'Invalid priority value';
  }
  
  // Date validation
  if (formData.startDate && formData.dueDate) {
    const startDate = new Date(formData.startDate);
    const dueDate = new Date(formData.dueDate);
    
    if (isNaN(startDate.getTime())) {
      return 'Invalid start date format';
    }
    
    if (isNaN(dueDate.getTime())) {
      return 'Invalid due date format';
    }
    
    if (startDate > dueDate) {
      return 'Start date cannot be after due date';
    }
  }
  
  // User assignment validation
  if (formData.assignTo && !users.find((user: User) => user.id === formData.assignTo)) {
    return 'Selected user is not valid';
  }
  
  return null; // No validation errors
}