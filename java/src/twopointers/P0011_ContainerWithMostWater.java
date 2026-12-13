package twopointers;

/**
 * 11. Container With Most Water (Medium)
 * https://leetcode.com/problems/container-with-most-water/
 *
 * You are given an integer array height of length n. There are n vertical lines drawn such that the two
 * endpoints of the i-th line are (i, 0) and (i, height[i]). Find two lines that together with the x-axis
 * form a container that holds the most water. Return the maximum amount of water a container can store.
 * You may not slant the container.
 *
 * Example 1: height = [1,8,6,2,5,4,8,3,7] -> 49   (lines at index 1 and 8: min(8,7) * (8-1) = 49)
 * Example 2: height = [1,1]               -> 1
 *
 * Constraints: n == height.length, 2 <= n <= 10^5, 0 <= height[i] <= 10^4
 *
 * Pattern: two pointers from opposite ends; always move the SHORTER line.
 */
public class P0011_ContainerWithMostWater {

    /** 1. Brute force: every pair of lines. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] height) {
        int best = 0;
        for (int i = 0; i < height.length; i++) {
            for (int j = i + 1; j < height.length; j++) {
                best = Math.max(best, Math.min(height[i], height[j]) * (j - i));
            }
        }
        return best;
    }

    /**
     * 2. Optimal: two pointers. Time O(n), Space O(1).
     * Area = min(h[l], h[r]) * width. Start with the widest container. Moving the TALLER line inward can
     * only shrink width while the min stays capped by the shorter line, so it never helps. The shorter line
     * has already formed its best container (with the widest possible partner), so we discard it.
     */
    public static int maxArea(int[] height) {
        int left = 0, right = height.length - 1, best = 0;
        while (left < right) {
            int h = Math.min(height[left], height[right]);
            best = Math.max(best, h * (right - left));
            if (height[left] < height[right]) left++;
            else right--;
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 8, 6, 2, 5, 4, 8, 3, 7}, {1, 1}, {4, 3, 2, 1, 4}, {1, 2, 1}, {2, 3, 4, 5, 18, 17, 6}};
        int[] want = {49, 1, 16, 2, 17};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (maxArea(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0011_ContainerWithMostWater: all tests passed");
    }
}
