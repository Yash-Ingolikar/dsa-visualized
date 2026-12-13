package twopointers;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

/**
 * 167. Two Sum II - Input Array Is Sorted (Medium)
 * https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/
 *
 * Given a 1-indexed array of integers `numbers` that is already sorted in non-decreasing order,
 * find two numbers such that they add up to a specific `target`. Let these two numbers be
 * numbers[index1] and numbers[index2] where 1 <= index1 < index2 <= numbers.length.
 * Return the indices of the two numbers, index1 and index2, added by one, as an int array of length 2.
 * There is exactly one solution and you may not use the same element twice.
 * Your solution must use only constant extra space.
 *
 * Example 1: numbers = [2,7,11,15], target = 9  -> [1,2]   (2 + 7 = 9)
 * Example 2: numbers = [2,3,4],     target = 6  -> [1,3]
 * Example 3: numbers = [-1,0],      target = -1 -> [1,2]
 *
 * Constraints: 2 <= numbers.length <= 3 * 10^4, -1000 <= numbers[i] <= 1000, sorted, exactly one answer.
 *
 * Pattern: two pointers from opposite ends.
 * Cue: SORTED input + looking for a PAIR with a given sum + O(1) space.
 */
public class P0167_TwoSumII {

    /** 1. Brute force: try every pair. Time O(n^2), Space O(1). */
    public static int[] bruteForce(int[] numbers, int target) {
        for (int i = 0; i < numbers.length; i++) {
            for (int j = i + 1; j < numbers.length; j++) {
                if (numbers[i] + numbers[j] == target) return new int[]{i + 1, j + 1};
            }
        }
        return new int[]{-1, -1};
    }

    /**
     * 2. Binary search for the complement. Time O(n log n), Space O(1).
     * For each i, the partner must be target - numbers[i]; the array is sorted so we can binary search it.
     */
    public static int[] binarySearch(int[] numbers, int target) {
        for (int i = 0; i < numbers.length; i++) {
            int need = target - numbers[i];
            int lo = i + 1, hi = numbers.length - 1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (numbers[mid] == need) return new int[]{i + 1, mid + 1};
                if (numbers[mid] < need) lo = mid + 1; else hi = mid - 1;
            }
        }
        return new int[]{-1, -1};
    }

    /** 3. HashMap (the classic Two Sum). Time O(n), Space O(n): breaks the O(1) space rule. */
    public static int[] hashMap(int[] numbers, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < numbers.length; i++) {
            Integer j = seen.get(target - numbers[i]);
            if (j != null) return new int[]{j + 1, i + 1};
            seen.put(numbers[i], i);
        }
        return new int[]{-1, -1};
    }

    /**
     * 4. Optimal: two pointers. Time O(n), Space O(1).
     * sum too small -> the left value is useless with every remaining right value, move left up.
     * sum too big   -> the right value is useless with every remaining left value, move right down.
     */
    public static int[] twoSum(int[] numbers, int target) {
        int left = 0, right = numbers.length - 1;
        while (left < right) {
            int sum = numbers[left] + numbers[right];
            if (sum == target) return new int[]{left + 1, right + 1};
            if (sum < target) left++;
            else right--;
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        int[][] nums = {{2, 7, 11, 15}, {2, 3, 4}, {-1, 0}, {1, 2, 3, 4, 4, 9, 56, 90}};
        int[] targets = {9, 6, -1, 8};
        int[][] expected = {{1, 2}, {1, 3}, {1, 2}, {4, 5}};
        for (int t = 0; t < nums.length; t++) {
            check(bruteForce(nums[t], targets[t]), expected[t]);
            check(binarySearch(nums[t], targets[t]), expected[t]);
            check(hashMap(nums[t], targets[t]), expected[t]);
            check(twoSum(nums[t], targets[t]), expected[t]);
        }
        System.out.println("P0167_TwoSumII: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
