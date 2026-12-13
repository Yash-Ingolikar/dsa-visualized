package twopointers;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * 26. Remove Duplicates from Sorted Array (Easy)
 * https://leetcode.com/problems/remove-duplicates-from-sorted-array/
 *
 * Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that
 * each unique element appears only once. The relative order of the elements should be kept the same.
 * Return k, the number of unique elements. The first k elements of nums must hold the unique elements
 * in order; what you leave beyond the first k does not matter.
 *
 * Example 1: nums = [1,1,2]                -> 2, nums = [1,2,_]
 * Example 2: nums = [0,0,1,1,1,2,2,3,3,4]  -> 5, nums = [0,1,2,3,4,_,_,_,_,_]
 *
 * Constraints: 1 <= nums.length <= 3 * 10^4, -100 <= nums[i] <= 100, sorted non-decreasing.
 *
 * Pattern: same-direction two pointers (slow = write position, fast = reader).
 */
public class P0026_RemoveDuplicatesFromSortedArray {

    /** 1. Brute force: collect uniques in an ordered set, write them back. Time O(n), Space O(n). */
    public static int bruteForce(int[] nums) {
        Set<Integer> unique = new LinkedHashSet<>();
        for (int x : nums) unique.add(x);
        int k = 0;
        for (int x : unique) nums[k++] = x;
        return k;
    }

    /** 2. Shift left on every duplicate (like deleting from an array). Time O(n^2), Space O(1). */
    public static int shiftLeft(int[] nums) {
        int len = nums.length;
        int i = 1;
        while (i < len) {
            if (nums[i] == nums[i - 1]) {
                for (int j = i; j + 1 < len; j++) nums[j] = nums[j + 1];
                len--;
            } else {
                i++;
            }
        }
        return len;
    }

    /**
     * 3. Optimal: slow/fast pointers. Time O(n), Space O(1).
     * Because the array is sorted, duplicates are adjacent: a value is new iff it differs from the last kept value.
     */
    public static int removeDuplicates(int[] nums) {
        int k = 1; // nums[0] is always kept
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] != nums[k - 1]) {
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 1, 2}, {0, 0, 1, 1, 1, 2, 2, 3, 3, 4}, {7}, {1, 2, 3}, {5, 5, 5}};
        int[][] want = {{1, 2}, {0, 1, 2, 3, 4}, {7}, {1, 2, 3}, {5}};
        for (int t = 0; t < in.length; t++) {
            int[] a = in[t].clone(); int k = bruteForce(a); check(Arrays.copyOf(a, k), want[t]);
            a = in[t].clone(); k = shiftLeft(a); check(Arrays.copyOf(a, k), want[t]);
            a = in[t].clone(); k = removeDuplicates(a); check(Arrays.copyOf(a, k), want[t]);
        }
        System.out.println("P0026_RemoveDuplicatesFromSortedArray: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
