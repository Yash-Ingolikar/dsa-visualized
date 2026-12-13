package slidingwindow;

/**
 * 121. Best Time to Buy and Sell Stock (Easy)
 * https://leetcode.com/problems/best-time-to-buy-and-sell-stock/
 *
 * You are given an array prices where prices[i] is the price of a given stock on the i-th day.
 * You want to maximize your profit by choosing a single day to buy one stock and choosing a different
 * day in the future to sell that stock. Return the maximum profit you can achieve from this
 * transaction. If you cannot achieve any profit, return 0.
 *
 * Example 1: prices = [7,1,5,3,6,4] -> 5   (buy on day 1 at 1, sell on day 4 at 6)
 * Example 2: prices = [7,6,4,3,1]   -> 0   (prices only fall)
 *
 * Constraints: 1 <= prices.length <= 10^5, 0 <= prices[i] <= 10^4
 *
 * Pattern: sliding window / running minimum. The window's left edge is the cheapest day so far.
 */
public class P0121_BestTimeToBuyAndSellStock {

    /** 1. Brute force: every (buy, sell) pair. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] prices) {
        int best = 0;
        for (int buy = 0; buy < prices.length; buy++)
            for (int sell = buy + 1; sell < prices.length; sell++)
                best = Math.max(best, prices[sell] - prices[buy]);
        return best;
    }

    /**
     * 2. Optimal: one pass with the minimum price so far. Time O(n), Space O(1).
     * For each sell day, the best buy day is simply the cheapest day before it.
     */
    public static int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE, best = 0;
        for (int price : prices) {
            if (price < minPrice) minPrice = price;
            else best = Math.max(best, price - minPrice);
        }
        return best;
    }

    /** 3. Same idea written as an explicit two-pointer window (left = buy day, right = sell day). */
    public static int twoPointers(int[] prices) {
        int left = 0, best = 0;
        for (int right = 1; right < prices.length; right++) {
            if (prices[right] < prices[left]) left = right;   // found a cheaper buy day: move the window start
            else best = Math.max(best, prices[right] - prices[left]);
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] in = {{7, 1, 5, 3, 6, 4}, {7, 6, 4, 3, 1}, {1}, {2, 4, 1}, {3, 2, 6, 5, 0, 3}};
        int[] want = {5, 0, 0, 2, 4};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (maxProfit(in[i]) != want[i]) throw new AssertionError("optimal " + i);
            if (twoPointers(in[i]) != want[i]) throw new AssertionError("twoPointers " + i);
        }
        System.out.println("P0121_BestTimeToBuyAndSellStock: all tests passed");
    }
}
